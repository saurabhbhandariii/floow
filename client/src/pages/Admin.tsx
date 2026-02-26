import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Users, FileText } from "lucide-react";
import { format } from "date-fns";

export default function Admin() {
  const { data: user } = useAuth();
  
  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: [api.admin.users.path],
    queryFn: async () => {
      const res = await fetch(api.admin.users.path, { credentials: "include" });
      return await res.json();
    },
    enabled: user?.email === 'admin@admin.com'
  });

  const { data: transactions, isLoading: loadingTxs } = useQuery({
    queryKey: [api.admin.transactions.path],
    queryFn: async () => {
      const res = await fetch(api.admin.transactions.path, { credentials: "include" });
      return await res.json();
    },
    enabled: user?.email === 'admin@admin.com'
  });

  if (user?.email !== 'admin@admin.com') {
    return <AppLayout><div className="text-center py-20 text-red-500">Access Denied. Admins only.</div></AppLayout>;
  }

  const formatMoney = (val: string | number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val));

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Admin Panel</h1>
        <p className="text-muted-foreground mt-1">Platform overview and management.</p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="bg-white border shadow-sm mb-6 p-1 rounded-xl">
          <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white px-6">
            <Users className="w-4 h-4 mr-2" /> Users
          </TabsTrigger>
          <TabsTrigger value="transactions" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white px-6">
            <FileText className="w-4 h-4 mr-2" /> Global Transactions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Registered Users</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingUsers ? <Loader2 className="animate-spin w-6 h-6 mx-auto" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-secondary/50 text-muted-foreground">
                      <tr>
                        <th className="px-6 py-3 font-medium">ID</th>
                        <th className="px-6 py-3 font-medium">Name</th>
                        <th className="px-6 py-3 font-medium">Email</th>
                        <th className="px-6 py-3 font-medium text-right">Wallet Balance</th>
                        <th className="px-6 py-3 font-medium">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {users?.map((u: any) => (
                        <tr key={u.id} className="hover:bg-secondary/20">
                          <td className="px-6 py-4 text-muted-foreground">#{u.id}</td>
                          <td className="px-6 py-4 font-bold">{u.name}</td>
                          <td className="px-6 py-4">{u.email}</td>
                          <td className="px-6 py-4 text-right font-semibold">{formatMoney(u.walletBalance)}</td>
                          <td className="px-6 py-4 text-muted-foreground">{format(new Date(u.createdAt), "MMM d, yyyy")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Platform Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTxs ? <Loader2 className="animate-spin w-6 h-6 mx-auto" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-secondary/50 text-muted-foreground">
                      <tr>
                        <th className="px-6 py-3 font-medium">User ID</th>
                        <th className="px-6 py-3 font-medium">Type</th>
                        <th className="px-6 py-3 font-medium text-right">Amount</th>
                        <th className="px-6 py-3 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {transactions?.map((tx: any) => (
                        <tr key={tx.id} className="hover:bg-secondary/20">
                          <td className="px-6 py-4 font-medium">User #{tx.userId}</td>
                          <td className="px-6 py-4 font-bold capitalize">{tx.type.toLowerCase()}</td>
                          <td className="px-6 py-4 text-right font-semibold">{formatMoney(tx.amount || tx.totalAmount)}</td>
                          <td className="px-6 py-4 text-muted-foreground">{format(new Date(tx.createdAt), "MMM d, h:mm a")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
