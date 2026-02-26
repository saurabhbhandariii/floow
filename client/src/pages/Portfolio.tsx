import { usePortfolio } from "@/hooks/use-portfolio";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, TrendingUp, TrendingDown, Briefcase } from "lucide-react";
import { Link } from "wouter";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";

export default function Portfolio() {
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

  const holdings = portfolio?.holdings || [];
  const invested = portfolio?.totalInvested || 0;
  const current = portfolio?.currentValue || 0;
  const totalReturn = current - invested;
  const returnPercent = invested > 0 ? (totalReturn / invested) * 100 : 0;
  const isPositive = totalReturn >= 0;

  // Colors for pie chart
  const COLORS = ['#00D09C', '#3b82f6', '#8b5cf6', '#6366f1', '#ec4899', '#f43f5e', '#f97316'];

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Your Portfolio</h1>
        <p className="text-muted-foreground mt-1">Track your investments and performance.</p>
      </div>

      {holdings.length === 0 ? (
        <Card className="border-dashed border-2 bg-transparent shadow-none">
          <CardContent className="p-16 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
              <Briefcase className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">Your portfolio is empty</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Start building your wealth by exploring and investing in stocks.
            </p>
            <Link href="/stocks" className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 hover:-translate-y-0.5">
              Explore Stocks
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary & Chart */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-muted-foreground mb-1">Current Value</p>
                <h2 className="text-4xl font-display font-bold">{formatMoney(current)}</h2>
                
                <div className="mt-6 space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-border">
                    <span className="text-muted-foreground">Invested</span>
                    <span className="font-semibold">{formatMoney(invested)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border">
                    <span className="text-muted-foreground">Total Returns</span>
                    <span className={`font-bold ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                      {isPositive ? '+' : ''}{formatMoney(totalReturn)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Return %</span>
                    <span className={`font-bold flex items-center gap-1 ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                      {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {returnPercent.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-white">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-6">Asset Allocation</h3>
                <div className="h-[250px] w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={holdings}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="currentValue"
                        nameKey="stock.symbol"
                      >
                        {holdings.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        formatter={(value: number) => formatMoney(value)}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                    <span className="text-muted-foreground text-sm">Assets</span>
                    <span className="font-bold text-xl">{holdings.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Holdings List */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-secondary/50 text-muted-foreground">
                    <tr>
                      <th className="px-6 py-4 font-medium rounded-tl-2xl">Asset</th>
                      <th className="px-6 py-4 font-medium">Quantity</th>
                      <th className="px-6 py-4 font-medium">Avg Price</th>
                      <th className="px-6 py-4 font-medium">LTP</th>
                      <th className="px-6 py-4 font-medium">Current Value</th>
                      <th className="px-6 py-4 font-medium text-right rounded-tr-2xl">P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h: any) => {
                      const isGain = h.totalGainLoss >= 0;
                      return (
                        <tr key={h.id} className="border-b border-border hover:bg-secondary/20 transition-colors">
                          <td className="px-6 py-4">
                            <Link href={`/stocks/${h.stockId}`} className="font-bold text-foreground hover:text-primary transition-colors flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs">
                                {h.stock.symbol.charAt(0)}
                              </div>
                              {h.stock.symbol}
                            </Link>
                          </td>
                          <td className="px-6 py-4 font-medium">{h.quantity}</td>
                          <td className="px-6 py-4 text-muted-foreground">{formatMoney(h.avgBuyPrice)}</td>
                          <td className="px-6 py-4 text-muted-foreground">{formatMoney(h.stock.price)}</td>
                          <td className="px-6 py-4 font-semibold">{formatMoney(h.currentValue)}</td>
                          <td className={`px-6 py-4 text-right font-bold ${isGain ? 'text-emerald-600' : 'text-red-600'}`}>
                            {isGain ? '+' : ''}{formatMoney(h.totalGainLoss)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
