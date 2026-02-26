import { db } from "./db";
import { eq, and } from "drizzle-orm";
import { 
  users, stocks, holdings, transactions, walletTransactions,
  type User, type InsertUser, type Stock, type InsertStock,
  type Holding, type InsertHolding, type Transaction, type InsertTransaction,
  type WalletTransaction, type InsertWalletTransaction, type PortfolioHolding
} from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;

  getStocks(): Promise<Stock[]>;
  getStock(id: number): Promise<Stock | undefined>;
  updateStock(id: number, price: string, changePercent: string): Promise<Stock>;
  createStock(stock: InsertStock): Promise<Stock>;

  getHoldings(userId: number): Promise<PortfolioHolding[]>;
  getHoldingByStock(userId: number, stockId: number): Promise<Holding | undefined>;
  createHolding(userId: number, stockId: number, quantity: number, avgBuyPrice: string): Promise<Holding>;
  updateHolding(id: number, quantity: number, avgBuyPrice: string): Promise<Holding>;
  deleteHolding(id: number): Promise<void>;

  getTransactions(userId: number): Promise<Transaction[]>;
  createTransaction(tx: InsertTransaction): Promise<Transaction>;

  getWalletTransactions(userId: number): Promise<WalletTransaction[]>;
  createWalletTransaction(tx: InsertWalletTransaction): Promise<WalletTransaction>;

  getAllUsers(): Promise<User[]>;
  getAllTransactions(): Promise<Transaction[]>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getStocks(): Promise<Stock[]> {
    return await db.select().from(stocks);
  }

  async getStock(id: number): Promise<Stock | undefined> {
    const [stock] = await db.select().from(stocks).where(eq(stocks.id, id));
    return stock;
  }

  async updateStock(id: number, price: string, changePercent: string): Promise<Stock> {
    const [stock] = await db.update(stocks).set({ price, changePercent }).where(eq(stocks.id, id)).returning();
    return stock;
  }

  async createStock(stock: InsertStock): Promise<Stock> {
    const [created] = await db.insert(stocks).values(stock).returning();
    return created;
  }

  async getHoldings(userId: number): Promise<PortfolioHolding[]> {
    const allHoldings = await db.select().from(holdings).where(eq(holdings.userId, userId));
    const allStocks = await this.getStocks();
    
    return allHoldings.map(h => {
      const stock = allStocks.find(s => s.id === h.stockId)!;
      const currentValue = Number(h.quantity) * Number(stock.price);
      const totalInvested = Number(h.quantity) * Number(h.avgBuyPrice);
      return {
        ...h,
        stock,
        currentValue,
        totalGainLoss: currentValue - totalInvested
      };
    });
  }

  async getHoldingByStock(userId: number, stockId: number): Promise<Holding | undefined> {
    const [holding] = await db.select().from(holdings).where(
      and(eq(holdings.userId, userId), eq(holdings.stockId, stockId))
    );
    return holding;
  }

  async createHolding(userId: number, stockId: number, quantity: number, avgBuyPrice: string): Promise<Holding> {
    const [holding] = await db.insert(holdings).values({ userId, stockId, quantity, avgBuyPrice }).returning();
    return holding;
  }

  async updateHolding(id: number, quantity: number, avgBuyPrice: string): Promise<Holding> {
    const [holding] = await db.update(holdings).set({ quantity, avgBuyPrice }).where(eq(holdings.id, id)).returning();
    return holding;
  }

  async deleteHolding(id: number): Promise<void> {
    await db.delete(holdings).where(eq(holdings.id, id));
  }

  async getTransactions(userId: number): Promise<Transaction[]> {
    return await db.select().from(transactions).where(eq(transactions.userId, userId));
  }

  async createTransaction(tx: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(tx).returning();
    return created;
  }

  async getWalletTransactions(userId: number): Promise<WalletTransaction[]> {
    return await db.select().from(walletTransactions).where(eq(walletTransactions.userId, userId));
  }

  async createWalletTransaction(tx: InsertWalletTransaction): Promise<WalletTransaction> {
    const [created] = await db.insert(walletTransactions).values(tx).returning();
    return created;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions);
  }
}

export const storage = new DatabaseStorage();
