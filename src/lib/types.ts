export type ProductCategory = "Makanan" | "Minuman" | "Snack" | "Rumah Tangga";

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  unit: string;
  emoji: string;
};

export type CartLine = {
  product: Product;
  qty: number;
};

export type PaymentMethod = "Tunai" | "QRIS" | "Kartu Debit";

export type TransactionItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  emoji: string;
};

export type Transaction = {
  id: string;
  number: string;
  createdAt: string;
  cashier: string;
  items: TransactionItem[];
  subtotal: number;
  tax: number;
  total: number;
  method: PaymentMethod;
  cashReceived: number | null;
  change: number | null;
};
