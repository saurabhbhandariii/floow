import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import passport from "passport";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  // Authentication Routes
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const existingUser = await storage.getUserByEmail(req.body.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await hashPassword(req.body.password);
      const user = await storage.createUser({
        ...req.body,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        const { password, ...userWithoutPassword } = user;
        res.status(201).json(userWithoutPassword);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      next(err);
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    const { password, ...userWithoutPassword } = req.user as any;
    res.status(200).json(userWithoutPassword);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out successfully" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const { password, ...userWithoutPassword } = req.user as any;
    res.status(200).json(userWithoutPassword);
  });

  // Middleware to protect routes
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    next();
  };

  // Stocks
  app.get(api.stocks.list.path, requireAuth, async (req, res) => {
    const stocks = await storage.getStocks();
    res.json(stocks);
  });

  app.get(api.stocks.get.path, requireAuth, async (req, res) => {
    const stock = await storage.getStock(Number(req.params.id));
    if (!stock) return res.status(404).json({ message: "Stock not found" });
    res.json(stock);
  });

  // Trade (Buy/Sell)
  app.post(api.trade.buy.path, requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const { stockId, quantity } = api.trade.buy.input.parse(req.body);
      
      const stock = await storage.getStock(stockId);
      if (!stock) return res.status(400).json({ message: "Invalid stock" });

      const totalAmount = quantity * Number(stock.price);
      if (Number(user.walletBalance) < totalAmount) {
        return res.status(400).json({ message: "Insufficient funds" });
      }

      // Deduct balance
      await storage.updateUser(user.id, {
        walletBalance: (Number(user.walletBalance) - totalAmount).toString(),
      });

      // Add to holdings
      const existingHolding = await storage.getHoldingByStock(user.id, stockId);
      if (existingHolding) {
        const newQty = existingHolding.quantity + quantity;
        const newTotalInvested = (existingHolding.quantity * Number(existingHolding.avgBuyPrice)) + totalAmount;
        const newAvgPrice = newTotalInvested / newQty;
        await storage.updateHolding(existingHolding.id, newQty, newAvgPrice.toString());
      } else {
        await storage.createHolding(user.id, stockId, quantity, stock.price.toString());
      }

      // Record transaction
      const tx = await storage.createTransaction({
        userId: user.id,
        stockId,
        type: "BUY",
        quantity,
        price: stock.price.toString(),
        totalAmount: totalAmount.toString()
      });

      res.status(201).json(tx);
    } catch (err) {
      res.status(400).json({ message: (err as any).message });
    }
  });

  app.post(api.trade.sell.path, requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      const { stockId, quantity } = api.trade.sell.input.parse(req.body);
      
      const stock = await storage.getStock(stockId);
      if (!stock) return res.status(400).json({ message: "Invalid stock" });

      const holding = await storage.getHoldingByStock(user.id, stockId);
      if (!holding || holding.quantity < quantity) {
        return res.status(400).json({ message: "Insufficient quantity to sell" });
      }

      const totalAmount = quantity * Number(stock.price);

      // Add to balance
      await storage.updateUser(user.id, {
        walletBalance: (Number(user.walletBalance) + totalAmount).toString(),
      });

      // Deduct from holdings
      if (holding.quantity === quantity) {
        await storage.deleteHolding(holding.id);
      } else {
        await storage.updateHolding(holding.id, holding.quantity - quantity, holding.avgBuyPrice);
      }

      // Record transaction
      const tx = await storage.createTransaction({
        userId: user.id,
        stockId,
        type: "SELL",
        quantity,
        price: stock.price.toString(),
        totalAmount: totalAmount.toString()
      });

      res.status(201).json(tx);
    } catch (err) {
      res.status(400).json({ message: (err as any).message });
    }
  });

  // Portfolio
  app.get(api.portfolio.get.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const holdings = await storage.getHoldings(user.id);
    
    let totalInvested = 0;
    let currentValue = 0;
    
    holdings.forEach(h => {
      totalInvested += (h.quantity * Number(h.avgBuyPrice));
      currentValue += h.currentValue;
    });

    res.json({ holdings, totalInvested, currentValue });
  });

  // Wallet
  app.post(api.wallet.deposit.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const { amount } = api.wallet.deposit.input.parse(req.body);

    const tx = await storage.createWalletTransaction({
      userId: user.id,
      type: "DEPOSIT",
      amount: amount.toString()
    });

    await storage.updateUser(user.id, {
      walletBalance: (Number(user.walletBalance) + amount).toString()
    });

    res.status(201).json(tx);
  });

  app.post(api.wallet.withdraw.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const { amount } = api.wallet.withdraw.input.parse(req.body);

    if (Number(user.walletBalance) < amount) {
      return res.status(400).json({ message: "Insufficient wallet balance" });
    }

    const tx = await storage.createWalletTransaction({
      userId: user.id,
      type: "WITHDRAW",
      amount: amount.toString()
    });

    await storage.updateUser(user.id, {
      walletBalance: (Number(user.walletBalance) - amount).toString()
    });

    res.status(201).json(tx);
  });

  // Transactions
  app.get(api.transactions.list.path, requireAuth, async (req, res) => {
    const user = req.user as any;
    const txs = await storage.getTransactions(user.id);
    res.json(txs);
  });

  // Admin
  app.get(api.admin.users.path, requireAuth, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users.map(u => { const { password, ...rest } = u; return rest; }));
  });

  app.get(api.admin.transactions.path, requireAuth, async (req, res) => {
    const txs = await storage.getAllTransactions();
    res.json(txs);
  });

  app.put(api.admin.updateStock.path, requireAuth, async (req, res) => {
    const stockId = Number(req.params.id);
    const { price } = req.body;
    
    const stock = await storage.getStock(stockId);
    if (!stock) return res.status(404).json({ message: "Stock not found" });

    const changePercent = ((price - Number(stock.price)) / Number(stock.price)) * 100;
    const updated = await storage.updateStock(stockId, price.toString(), changePercent.toString());
    res.json(updated);
  });

  // Background price simulation every 10 seconds
  setInterval(async () => {
    try {
      const allStocks = await storage.getStocks();
      for (const stock of allStocks) {
        // Random change between -2% to 2%
        const changeRate = 1 + (Math.random() * 0.04 - 0.02);
        const newPrice = Number(stock.price) * changeRate;
        const changePercent = ((newPrice - Number(stock.price)) / Number(stock.price)) * 100;
        
        await storage.updateStock(stock.id, newPrice.toFixed(2), changePercent.toFixed(2));
      }
    } catch (err) {
      console.error("Simulation error", err);
    }
  }, 10000);

  // Seed DB Function
  seedDatabase().catch(console.error);

  return httpServer;
}

const SEED_STOCKS = [
  { symbol: "AAPL", name: "Apple Inc.", price: "175.50", changePercent: "0.0", marketCap: "2800000000000" },
  { symbol: "MSFT", name: "Microsoft Corp.", price: "315.20", changePercent: "0.0", marketCap: "2400000000000" },
  { symbol: "GOOGL", name: "Alphabet Inc.", price: "135.10", changePercent: "0.0", marketCap: "1700000000000" },
  { symbol: "AMZN", name: "Amazon.com Inc.", price: "130.40", changePercent: "0.0", marketCap: "1350000000000" },
  { symbol: "TSLA", name: "Tesla Inc.", price: "240.50", changePercent: "0.0", marketCap: "760000000000" },
  { symbol: "NVDA", name: "NVIDIA Corp.", price: "450.20", changePercent: "0.0", marketCap: "1100000000000" },
  { symbol: "META", name: "Meta Platforms", price: "300.10", changePercent: "0.0", marketCap: "780000000000" },
];

async function seedDatabase() {
  const existing = await storage.getStocks();
  if (existing.length === 0) {
    console.log("Seeding initial stocks...");
    for (const stock of SEED_STOCKS) {
      await storage.createStock(stock);
    }
  }
}
