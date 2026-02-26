import { useAuth } from "@/hooks/use-auth";
import { usePortfolio } from "@/hooks/use-portfolio";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowUpRight, ArrowDownRight, Wallet, PieChart, TrendingUp, Loader2 } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, LineChart } from "recharts";

// Fake data for the portfolio trend line
const mockChartData = Array.from({ length: 20 }).map((_, i) => ({
  value: 10000 + Math.random() * 2000 + (i * 200)
}));

export default function Dashboard() {
  const { data: user } = useAuth();
  const { data: portfolio, isLoading } = usePortfolio();

  const formatMoney = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const invested = portfolio?.totalInvested || 0;
  const current = portfolio?.currentValue || 0;
  const totalReturn = current - invested;
  const returnPercent = invested > 0 ? (totalReturn / invested) * 100 : 0;
  const isPositive = totalReturn >= 0;

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Hello, {user?.name.split(' ')[0]} 👋</h1>
        <p className="text-muted-foreground mt-1">Here's your portfolio overview today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Main Portfolio Card */}
        <Card className="md:col-span-2 overflow-hidden border-0 shadow-lg shadow-black/5 bg-white relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
          <CardContent className="p-8 relative">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Total Portfolio Value</p>
                <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground">
                  {formatMoney(current)}
                </h2>
                <div className={`flex items-center gap-2 mt-3 font-medium px-3 py-1.5 rounded-full inline-flex ${isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  <span>{formatMoney(Math.abs(totalReturn))}</span>
                  <span>({Math.abs(returnPercent).toFixed(2)}%)</span>
                  <span className="text-xs opacity-80">All time</span>
                </div>
              </div>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Invested</p>
                <p className="text-xl font-semibold">{formatMoney(invested)}</p>
              </div>
            </div>

            <div className="h-[200px] w-full -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorValue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions & Wallet */}
        <div className="space-y-6 flex flex-col">
          <Card className="bg-primary text-primary-foreground border-0 shadow-lg shadow-primary/20 flex-1">
            <CardContent className="p-6 flex flex-col h-full justify-between">
              <div>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <p className="text-primary-foreground/80 font-medium">Available to Invest</p>
                <h3 className="text-3xl font-display font-bold mt-1">
                  {formatMoney(Number(user?.walletBalance) || 0)}
                </h3>
              </div>
              <div className="mt-6 flex gap-3">
                <Link href="/wallet" className="flex-1">
                  <Button variant="secondary" className="w-full bg-white text-primary hover:bg-white/90">
                    Add Money
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Link href="/stocks" className="block">
                  <div className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-secondary transition-colors group">
                    <span className="font-medium group-hover:text-primary transition-colors">Explore Stocks</span>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </Link>
                <Link href="/portfolio" className="block">
                  <div className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-secondary transition-colors group">
                    <span className="font-medium group-hover:text-primary transition-colors">View Holdings</span>
                    <PieChart className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Top Holdings Snippet */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold">Your Top Holdings</h2>
          <Link href="/portfolio" className="text-primary text-sm font-semibold hover:underline">
            View all
          </Link>
        </div>
        
        {portfolio?.holdings && portfolio.holdings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {portfolio.holdings.slice(0, 3).map((holding: any) => {
              const holdingReturn = holding.totalGainLoss;
              const isGain = holdingReturn >= 0;
              
              return (
                <Link key={holding.id} href={`/stocks/${holding.stockId}`} className="block">
                  <Card className="hover-lift border-0 shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-lg">{holding.stock.symbol}</h3>
                          <p className="text-xs text-muted-foreground truncate max-w-[120px]">{holding.stock.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatMoney(holding.currentValue)}</p>
                          <p className="text-xs text-muted-foreground">{holding.quantity} shares</p>
                        </div>
                      </div>
                      <div className={`flex items-center gap-1 text-sm font-medium ${isGain ? 'text-emerald-600' : 'text-red-600'}`}>
                        {isGain ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {formatMoney(Math.abs(holdingReturn))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card className="border-dashed border-2 bg-transparent shadow-none">
            <CardContent className="p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
                <LineChart className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">You don't own any stocks yet.</p>
              <Link href="/stocks">
                <Button className="rounded-full px-8">Start Investing</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
