import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useTrade() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const buyMutation = useMutation({
    mutationFn: async (data: z.infer<typeof api.trade.buy.input>) => {
      const res = await fetch(api.trade.buy.path, {
        method: api.trade.buy.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to buy stock");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.portfolio.get.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
      toast({ title: "Order Executed", description: "Buy order completed successfully." });
    },
    onError: (err) => {
      toast({ title: "Order Failed", description: err.message, variant: "destructive" });
    }
  });

  const sellMutation = useMutation({
    mutationFn: async (data: z.infer<typeof api.trade.sell.input>) => {
      const res = await fetch(api.trade.sell.path, {
        method: api.trade.sell.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to sell stock");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.portfolio.get.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
      toast({ title: "Order Executed", description: "Sell order completed successfully." });
    },
    onError: (err) => {
      toast({ title: "Order Failed", description: err.message, variant: "destructive" });
    }
  });

  return { buy: buyMutation, sell: sellMutation };
}
