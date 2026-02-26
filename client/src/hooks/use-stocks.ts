import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// Helper to parse string numerics from DB
const parseStockNumbers = (stock: any) => ({
  ...stock,
  price: parseFloat(stock.price),
  changePercent: parseFloat(stock.changePercent),
  marketCap: parseFloat(stock.marketCap),
});

export function useStocks() {
  return useQuery({
    queryKey: [api.stocks.list.path],
    queryFn: async () => {
      const res = await fetch(api.stocks.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stocks");
      const data = api.stocks.list.responses[200].parse(await res.json());
      return data.map(parseStockNumbers);
    },
  });
}

export function useStock(id: number) {
  return useQuery({
    queryKey: [api.stocks.get.path, id],
    queryFn: async () => {
      if (isNaN(id)) return null;
      const url = buildUrl(api.stocks.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch stock");
      const data = api.stocks.get.responses[200].parse(await res.json());
      return parseStockNumbers(data);
    },
    enabled: !isNaN(id),
  });
}
