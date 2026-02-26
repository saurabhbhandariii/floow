import { useState } from "react";
import { useParams, Link } from "wouter";
import { useStock } from "@/hooks/use-stocks";
import { useTrade } from "@/hooks/use-trade";
import { useAuth } from "@/hooks/use-auth";
import { usePortfolio } from "@/hooks/use-portfolio";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, TrendingUp, TrendingDown, Loader2, Wallet } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, YAxis } from "recharts";

export default function StockDetail() {
  const { id } = useParams();
  const stockId = parseInt(id || "0");
  
  const { data: user } = useAuth();
  const { data: stock, isLoading: loadingStock } = useStock(stockId);
  const { data: portfolio } = usePortfolio();
  const { buy, sell } = useTrade();
  
  const [quantity, setQuantity] = useState("1");
  const numQuantity = parseInt(quantity) || 0;

  const formatMoney = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  if (loadingStock) {
    return (
      <AppLayout>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!stock) {
    return (
      <AppLayout>
        <div className="text-center py-20">Stock not found</div>
      </AppLayout>
    );
  }

  const isPositive = stock.changePercent >= 0;
  const holding = portfolio?.holdings.find((h: any) => h.stockId === stock.id);
  const ownedQuantity = holding?.quantity || 0;
  
  const estimatedCost = numQuantity * stock.price;
  const canBuy = numQuantity > 0 && Number(user?.walletBalance) >= estimatedCost;
  const canSell = numQuantity > 0 && ownedQuantity >= numQuantity;

  // Fake chart data based on current price
  const chartData = Array.from({ length: 30 }).map((_, i) => ({
    value: stock.price * (1 + (Math.sin(i) * 0.05))
  }));

  const handleTrade = (type: 'BUY' | 'SELL') => {
    if (type === 'BUY') {
      buy.mutate({ stockId: stock.id, quantity: numQuantity }, {
        onSuccess: () => setQuantity("1")
      });
    } else {
      sell.mutate({ stockId: stock.id, quantity: numQuantity }, {
        onSuccess: () => setQuantity("1")
      });
    }
  };

  return (
    <AppLayout>
      <Link href="/stocks" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Explore
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info & Chart */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary text-xl">
                {stock.symbol.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold">{stock.name}</h1>
                <p className="text-muted-foreground">{stock.symbol}</p>
              </div>
            </div>
            
            <div className="mt-6">
              <h2 className="text-5xl font-display font-bold">{formatMoney(stock.price)}</h2>
              <div className={`flex items-center gap-2 mt-2 font-medium ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                <span className="text-lg">{isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%</span>
              </div>
            </div>
          </div>

          <Card className="border-0 shadow-sm bg-white pt-6">
            <CardContent>
              <div className="h-[300px] w-full -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="stockGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke={isPositive ? "#10b981" : "#ef4444"} 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#stockGradient)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-border">
                <div>
                  <p className="text-sm text-muted-foreground">Market Cap</p>
                  <p className="font-semibold">{formatMoney(stock.marketCap)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Today's High</p>
                  <p className="font-semibold">{formatMoney(stock.price * 1.02)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Today's Low</p>
                  <p className="font-semibold">{formatMoney(stock.price * 0.98)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Volume</p>
                  <p className="font-semibold">{(stock.marketCap / stock.price / 100).toFixed(0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trade Box */}
        <div>
          <Card className="sticky top-6 border-0 shadow-lg shadow-black/5 bg-white">
            <CardContent className="p-6">
              <Tabs defaultValue="buy" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-secondary/50 rounded-xl p-1 mb-6">
                  <TabsTrigger value="buy" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-sm font-semibold transition-all">Buy</TabsTrigger>
                  <TabsTrigger value="sell" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm font-semibold transition-all">Sell</TabsTrigger>
                </TabsList>

                <div className="flex justify-between text-sm mb-4">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Wallet className="w-4 h-4" /> Balance
                  </span>
                  <span className="font-semibold">{formatMoney(Number(user?.walletBalance) || 0)}</span>
                </div>
                
                {ownedQuantity > 0 && (
                  <div className="flex justify-between text-sm mb-6 bg-secondary/50 px-3 py-2 rounded-lg">
                    <span className="text-muted-foreground">Owned Shares</span>
                    <span className="font-semibold">{ownedQuantity}</span>
                  </div>
                )}

                <TabsContent value="buy" className="mt-0">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Quantity</label>
                      <Input 
                        type="number" 
                        min="1" 
                        value={quantity} 
                        onChange={(e) => setQuantity(e.target.value)}
                        className="h-12 text-lg text-center rounded-xl bg-white border-border"
                      />
                    </div>
                    <div className="flex justify-between py-4 border-t border-border">
                      <span className="text-muted-foreground">Estimated Cost</span>
                      <span className="font-bold text-lg">{formatMoney(estimatedCost)}</span>
                    </div>
                    <Button 
                      className="w-full h-14 text-lg font-bold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                      disabled={!canBuy || buy.isPending}
                      onClick={() => handleTrade('BUY')}
                    >
                      {buy.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Buy Now"}
                    </Button>
                    {!canBuy && numQuantity > 0 && (
                      <p className="text-xs text-red-500 text-center mt-2">Insufficient funds</p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="sell" className="mt-0">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Quantity</label>
                      <Input 
                        type="number" 
                        min="1" 
                        max={ownedQuantity}
                        value={quantity} 
                        onChange={(e) => setQuantity(e.target.value)}
                        className="h-12 text-lg text-center rounded-xl bg-white border-border"
                      />
                    </div>
                    <div className="flex justify-between py-4 border-t border-border">
                      <span className="text-muted-foreground">Estimated Return</span>
                      <span className="font-bold text-lg">{formatMoney(estimatedCost)}</span>
                    </div>
                    <Button 
                      variant="destructive"
                      className="w-full h-14 text-lg font-bold rounded-xl shadow-lg shadow-red-500/25 hover:bg-red-600"
                      disabled={!canSell || sell.isPending}
                      onClick={() => handleTrade('SELL')}
                    >
                      {sell.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Sell Now"}
                    </Button>
                    {!canSell && numQuantity > 0 && (
                      <p className="text-xs text-red-500 text-center mt-2">You don't own enough shares</p>
                    )}
                  </div>
                </TabsContent>

              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
