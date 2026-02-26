import { useWalletTransactions } from "@/hooks/use-wallet";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowRightLeft } from "lucide-react";
import { format } from "date-fns";

export default function Transactions() {
  const { data: transactions, isLoading } = useWalletTransactions();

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

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">All Transactions</h1>
        <p className="text-muted-foreground mt-1">History of all your trades and wallet movements.</p>
      </div>

      <Card className="border-0 shadow-sm bg-white overflow-hidden">
        {transactions?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground flex flex-col items-center">
            <ArrowRightLeft className="w-12 h-12 mb-4 opacity-20" />
            No transaction history found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-secondary/50 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">Detail</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions?.map((tx: any) => {
                  const isTrade = tx.type === 'BUY' || tx.type === 'SELL';
                  const isDeposit = tx.type === 'DEPOSIT';
                  
                  let colorClass = "text-foreground";
                  if (tx.type === 'BUY') colorClass = "text-blue-600";
                  if (tx.type === 'SELL') colorClass = "text-fuchsia-600";
                  if (tx.type === 'DEPOSIT') colorClass = "text-emerald-600";
                  
                  return (
                    <tr key={tx.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize bg-opacity-10 ${colorClass.replace('text-', 'bg-')} ${colorClass}`}>
                          {tx.type.toLowerCase()}
                        </span>
                      </td>
                      <td className="px-6 py-5 font-medium">
                        {isTrade ? `${tx.quantity} shares @ ${formatMoney(tx.price)}` : 'Wallet Transfer'}
                      </td>
                      <td className="px-6 py-5 text-muted-foreground">
                        {format(new Date(tx.createdAt), "MMM d, yyyy • h:mm a")}
                      </td>
                      <td className={`px-6 py-5 text-right font-bold ${isDeposit || tx.type === 'SELL' ? 'text-emerald-600' : 'text-foreground'}`}>
                        {isDeposit || tx.type === 'SELL' ? '+' : '-'}{formatMoney(tx.amount || tx.totalAmount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </AppLayout>
  );
}
