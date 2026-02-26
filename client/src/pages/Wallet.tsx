import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useWalletTransactions, useDeposit, useWithdraw } from "@/hooks/use-wallet";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Wallet as WalletIcon, ArrowDownToLine, ArrowUpFromLine, History, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function WalletPage() {
  const { data: user } = useAuth();
  const { data: transactions, isLoading } = useWalletTransactions();
  const deposit = useDeposit();
  const withdraw = useWithdraw();
  
  const [amount, setAmount] = useState("");
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);

  const formatMoney = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    deposit.mutate({ amount: parseFloat(amount) }, {
      onSuccess: () => {
        setIsDepositOpen(false);
        setAmount("");
      }
    });
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    withdraw.mutate({ amount: parseFloat(amount) }, {
      onSuccess: () => {
        setIsWithdrawOpen(false);
        setAmount("");
      }
    });
  };

  const walletTxs = transactions?.filter((tx: any) => tx.type === 'DEPOSIT' || tx.type === 'WITHDRAW') || [];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold">Wallet</h1>
          <p className="text-muted-foreground mt-1">Manage your funds and view transactions.</p>
        </div>

        <Card className="border-0 shadow-lg shadow-primary/10 bg-gradient-to-br from-primary to-emerald-700 text-white mb-8">
          <CardContent className="p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner">
                <WalletIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-white/80 font-medium mb-1">Available Balance</p>
                <h2 className="text-5xl font-display font-bold">{formatMoney(Number(user?.walletBalance) || 0)}</h2>
              </div>
            </div>
            
            <div className="flex gap-4 w-full sm:w-auto">
              <Dialog open={isDepositOpen} onOpenChange={setIsDepositOpen}>
                <DialogTrigger asChild>
                  <Button className="flex-1 sm:flex-none bg-white text-primary hover:bg-white/90 h-12 rounded-xl px-6 font-bold shadow-md">
                    <ArrowDownToLine className="w-5 h-5 mr-2" /> Deposit
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md rounded-2xl p-6">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-display">Add Funds</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleDeposit} className="space-y-6 mt-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Amount (USD)</label>
                      <Input 
                        type="number" 
                        min="1" 
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="h-14 text-2xl px-4 rounded-xl border-2 focus:ring-primary/20"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/20" disabled={deposit.isPending}>
                      {deposit.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Confirm Deposit"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={isWithdrawOpen} onOpenChange={setIsWithdrawOpen}>
                <DialogTrigger asChild>
                  <Button className="flex-1 sm:flex-none bg-white/20 text-white hover:bg-white/30 border border-white/30 h-12 rounded-xl px-6 font-bold backdrop-blur-sm">
                    <ArrowUpFromLine className="w-5 h-5 mr-2" /> Withdraw
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md rounded-2xl p-6">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-display">Withdraw Funds</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleWithdraw} className="space-y-6 mt-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block text-muted-foreground flex justify-between">
                        <span>Amount (USD)</span>
                        <span>Max: {formatMoney(Number(user?.walletBalance) || 0)}</span>
                      </label>
                      <Input 
                        type="number" 
                        min="1" 
                        max={Number(user?.walletBalance) || 0}
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="h-14 text-2xl px-4 rounded-xl border-2 focus:ring-primary/20"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/20" disabled={withdraw.isPending}>
                      {withdraw.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Confirm Withdrawal"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-0">
            <div className="p-6 border-b border-border flex items-center gap-2">
              <History className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-semibold text-lg">Wallet History</h3>
            </div>
            
            {isLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : walletTxs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No transactions found.</div>
            ) : (
              <div className="divide-y divide-border">
                {walletTxs.map((tx: any) => {
                  const isDeposit = tx.type === 'DEPOSIT';
                  return (
                    <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isDeposit ? 'bg-emerald-100 text-emerald-600' : 'bg-secondary text-foreground'}`}>
                          {isDeposit ? <ArrowDownToLine className="w-5 h-5" /> : <ArrowUpFromLine className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-bold text-foreground capitalize">{tx.type.toLowerCase()}</p>
                          <p className="text-sm text-muted-foreground">{format(new Date(tx.createdAt), "MMM d, yyyy • h:mm a")}</p>
                        </div>
                      </div>
                      <div className={`font-bold text-lg ${isDeposit ? 'text-emerald-600' : 'text-foreground'}`}>
                        {isDeposit ? '+' : '-'}{formatMoney(tx.amount || tx.totalAmount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
