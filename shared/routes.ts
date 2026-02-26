import { z } from "zod";
import { 
  users, 
  stocks, 
  holdings, 
  transactions, 
  walletTransactions 
} from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  badRequest: z.object({ message: z.string() }),
};

const userSchemaResponse = z.custom<Omit<typeof users.$inferSelect, "password">>();
const stockSchema = z.custom<typeof stocks.$inferSelect>();
const transactionSchema = z.custom<typeof transactions.$inferSelect>();
const walletSchema = z.custom<typeof walletTransactions.$inferSelect>();

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: z.object({
        name: z.string(),
        email: z.string().email(),
        password: z.string().min(6),
      }),
      responses: {
        201: userSchemaResponse,
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        email: z.string().email(),
        password: z.string(),
      }),
      responses: {
        200: userSchemaResponse,
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: { 200: z.object({ message: z.string() }) },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: userSchemaResponse,
        401: errorSchemas.unauthorized,
      },
    }
  },
  stocks: {
    list: {
      method: 'GET' as const,
      path: '/api/stocks' as const,
      responses: { 200: z.array(stockSchema) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/stocks/:id' as const,
      responses: {
        200: stockSchema,
        404: errorSchemas.notFound,
      },
    },
  },
  trade: {
    buy: {
      method: 'POST' as const,
      path: '/api/trade/buy' as const,
      input: z.object({ stockId: z.number(), quantity: z.number().min(1) }),
      responses: {
        201: transactionSchema,
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
    sell: {
      method: 'POST' as const,
      path: '/api/trade/sell' as const,
      input: z.object({ stockId: z.number(), quantity: z.number().min(1) }),
      responses: {
        201: transactionSchema,
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
  },
  portfolio: {
    get: {
      method: 'GET' as const,
      path: '/api/portfolio' as const,
      responses: {
        200: z.object({
          holdings: z.array(z.any()), // custom typed on frontend as PortfolioHolding
          totalInvested: z.number(),
          currentValue: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  wallet: {
    deposit: {
      method: 'POST' as const,
      path: '/api/wallet/deposit' as const,
      input: z.object({ amount: z.number().min(1) }),
      responses: {
        201: walletSchema,
        401: errorSchemas.unauthorized,
      },
    },
    withdraw: {
      method: 'POST' as const,
      path: '/api/wallet/withdraw' as const,
      input: z.object({ amount: z.number().min(1) }),
      responses: {
        201: walletSchema,
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
  },
  admin: {
    users: {
      method: 'GET' as const,
      path: '/api/admin/users' as const,
      responses: { 200: z.array(userSchemaResponse), 401: errorSchemas.unauthorized }
    },
    transactions: {
      method: 'GET' as const,
      path: '/api/admin/transactions' as const,
      responses: { 200: z.array(z.any()), 401: errorSchemas.unauthorized }
    },
    updateStock: {
      method: 'PUT' as const,
      path: '/api/admin/stock/:id' as const,
      input: z.object({ price: z.number() }),
      responses: { 200: stockSchema, 401: errorSchemas.unauthorized }
    }
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions' as const,
      responses: { 200: z.array(z.any()), 401: errorSchemas.unauthorized }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
