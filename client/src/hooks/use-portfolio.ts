import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function usePortfolio() {
  return useQuery({
    queryKey: [api.portfolio.get.path],
    queryFn: async () => {
      const res = await fetch(api.portfolio.get.path, { credentials: "include" });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch portfolio");
      
      const raw = await res.json();
      
      // Parse numeric string values from DB to numbers for frontend calculation
      return {
        ...raw,
        totalInvested: parseFloat(raw.totalInvested || 0),
        currentValue: parseFloat(raw.currentValue || 0),
        holdings: raw.holdings.map((h: any) => ({
          ...h,
          avgBuyPrice: parseFloat(h.avgBuyPrice),
          currentValue: parseFloat(h.currentValue),
          totalGainLoss: parseFloat(h.totalGainLoss),
          stock: {
            ...h.stock,
            price: parseFloat(h.stock.price),
            changePercent: parseFloat(h.stock.changePercent)
          }
        }))
      };
    },
  });
}
