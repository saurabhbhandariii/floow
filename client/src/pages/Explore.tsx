import { useState } from "react";
import { Link } from "wouter";
import { useStocks } from "@/hooks/use-stocks";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, TrendingUp, TrendingDown, Loader2 } from "lucide-react";

export default function Explore() {
  const { data: stocks, isLoading } = useStocks();
  const [search, setSearch] = useState("");

  const formatMoney = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const filteredStocks = stocks?.filter(s => 
    s.symbol.toLowerCase().includes(search.toLowerCase()) || 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Explore Stocks</h1>
          <p className="text-muted-foreground mt-1">Discover opportunities and build your wealth.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search stocks..." 
            className="pl-10 h-12 rounded-xl bg-white border-0 shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredStocks?.map((stock) => {
            const isPositive = stock.changePercent >= 0;
            return (
              <Link key={stock.id} href={`/stocks/${stock.id}`} className="block">
                <Card className="hover-lift border-0 shadow-sm bg-white overflow-hidden group">
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-bold text-foreground group-hover:bg-primary group-hover:text-white transition-colors">
                          {stock.symbol.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg leading-tight">{stock.symbol}</h3>
                          <p className="text-xs text-muted-foreground truncate max-w-[100px]">{stock.name}</p>
                        </div>
                      </div>
                      <div className={`p-1.5 rounded-md ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-2xl font-semibold font-display">{formatMoney(stock.price)}</p>
                      <p className={`text-sm font-medium mt-1 ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                        {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
          
          {filteredStocks?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No stocks found matching "{search}"
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
