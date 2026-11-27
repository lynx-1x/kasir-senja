import type {
  CartLine,
  PaymentMethod,
  Transaction,
  TransactionItem,
} from "./types";

const STORAGE_KEY = "kasirku.transactions.v1";
const MAX_STORED_TRANSACTIONS = 250;

export const TRANSACTIONS_EVENT = "kasirku:transactions";

export const TAX_RATE = 0.11;

export type CartTotals = {
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
};

export type TransactionSummary = {
  count: number;
  revenue: number;
  items: number;
  average: number;
};

export function calculateTotals(lines: CartLine[]): CartTotals {
  const subtotal = lines.reduce(
    (sum, line) => sum + line.product.price * line.qty,
    0,
  );
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE);

  return { subtotal, tax, total: subtotal + tax, itemCount };
}

export function toTransactionItems(lines: CartLine[]): TransactionItem[] {
  return lines.map((line) => ({
    productId: line.product.id,
    name: line.product.name,
    price: line.product.price,
    qty: line.qty,
    emoji: line.product.emoji,
  }));
}

export function createReceiptNumber(date = new Date()): string {
  const year = String(date.getFullYear()).slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const suffix = String(Math.floor(1000 + Math.random() * 9000));

  return `KSK-${year}${month}${day}-${suffix}`;
}

export function summarizeTransactions(
  transactions: Transaction[],
): TransactionSummary {
  const revenue = transactions.reduce(
    (sum, transaction) => sum + transaction.total,
    0,
  );
  const items = transactions.reduce(
    (sum, transaction) =>
      sum + transaction.items.reduce((itemSum, item) => itemSum + item.qty, 0),
    0,
  );

  return {
    count: transactions.length,
    revenue,
    items,
    average: transactions.length > 0 ? Math.round(revenue / transactions.length) : 0,
  };
}

export function isToday(iso: string): boolean {
  const date = new Date(iso);
  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function getTodaySummary(
  transactions: Transaction[],
): TransactionSummary {
  return summarizeTransactions(transactions.filter((tx) => isToday(tx.createdAt)));
}

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== "object") return false;

  const tx = value as Partial<Transaction>;

  return (
    typeof tx.id === "string" &&
    typeof tx.number === "string" &&
    typeof tx.createdAt === "string" &&
    typeof tx.cashier === "string" &&
    Array.isArray(tx.items) &&
    typeof tx.subtotal === "number" &&
    typeof tx.tax === "number" &&
    typeof tx.total === "number" &&
    (tx.method === "Tunai" ||
      tx.method === "QRIS" ||
      tx.method === "Kartu Debit")
  );
}

export function readTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(isTransaction)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export function saveTransaction(transaction: Transaction): void {
  if (typeof window === "undefined") return;

  try {
    const next = [transaction, ...readTransactions()].slice(
      0,
      MAX_STORED_TRANSACTIONS,
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(TRANSACTIONS_EVENT));
  } catch {
    // Local storage can be unavailable (private mode / quota). The sale still
    // completes in the current session; only persistence is skipped.
  }
}

export function clearTransactions(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(TRANSACTIONS_EVENT));
  } catch {
    // Ignore storage errors.
  }
}

export type PaymentDraft = {
  method: PaymentMethod;
  cashReceived: number | null;
};
