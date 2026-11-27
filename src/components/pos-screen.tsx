"use client";

import { useEffect, useMemo, useState } from "react";
import { CartContents } from "@/components/cart-contents";
import { PaymentDialog } from "@/components/payment-dialog";
import { ProductCard } from "@/components/product-card";
import { ReceiptDialog } from "@/components/receipt-dialog";
import {
  BagIcon,
  ChevronRightIcon,
  PackageIcon,
  SearchIcon,
  XIcon,
} from "@/components/icons";
import { formatIDR } from "@/lib/format";
import {
  CATEGORIES,
  PRODUCTS,
  type CategoryFilter,
} from "@/lib/products";
import {
  calculateTotals,
  createReceiptNumber,
  getTodaySummary,
  saveTransaction,
  toTransactionItems,
} from "@/lib/transactions";
import { useTransactions } from "@/lib/use-transactions";
import type {
  CartLine,
  PaymentMethod,
  Product,
  Transaction,
} from "@/lib/types";

export function PosScreen({ cashier }: { cashier: string }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("Semua");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const transactions = useTransactions();

  useEffect(() => {
    if (!cartOpen) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setCartOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cartOpen]);

  const totals = useMemo(() => calculateTotals(cart), [cart]);
  const today = useMemo(
    () => getTodaySummary(transactions),
    [transactions],
  );

  const filteredProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return PRODUCTS.filter((product) => {
      const matchesCategory =
        category === "Semua" || product.category === category;
      const matchesQuery =
        needle.length === 0 ||
        product.name.toLowerCase().includes(needle) ||
        product.category.toLowerCase().includes(needle);

      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  function addProduct(product: Product) {
    setCart((current) => {
      const existing = current.find(
        (line) => line.product.id === product.id,
      );

      if (existing) {
        return current.map((line) =>
          line.product.id === product.id
            ? { ...line, qty: line.qty + 1 }
            : line,
        );
      }

      return [...current, { product, qty: 1 }];
    });
  }

  function changeQuantity(productId: string, qty: number) {
    setCart((current) => {
      if (qty <= 0) {
        return current.filter((line) => line.product.id !== productId);
      }

      return current.map((line) =>
        line.product.id === productId ? { ...line, qty } : line,
      );
    });
  }

  function removeProduct(productId: string) {
    setCart((current) =>
      current.filter((line) => line.product.id !== productId),
    );
  }

  function openPayment() {
    if (cart.length === 0) return;
    setCartOpen(false);
    setPaymentOpen(true);
  }

  function confirmPayment(
    method: PaymentMethod,
    cashReceived: number | null,
  ) {
    if (cart.length === 0) return;

    const now = new Date();
    const transaction: Transaction = {
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      number: createReceiptNumber(now),
      createdAt: now.toISOString(),
      cashier,
      items: toTransactionItems(cart),
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      method,
      cashReceived,
      change:
        cashReceived === null
          ? null
          : Math.max(0, cashReceived - totals.total),
    };

    saveTransaction(transaction);
    setPaymentOpen(false);
    setCart([]);
    setCartOpen(false);
    setReceipt(transaction);
  }

  function resetFilters() {
    setQuery("");
    setCategory("Semua");
  }

  const hasFilter = query.trim().length > 0 || category !== "Semua";

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Kasir
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Pilih produk, atur jumlah, lalu bayar.
          </p>
        </div>

        <div className="flex gap-2">
          <div className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-2.5 sm:flex-none">
            <p className="text-[11px] text-ink-soft">Transaksi hari ini</p>
            <p className="tabular mt-0.5 font-mono text-lg font-semibold">
              {today.count}
            </p>
          </div>
          <div className="min-w-0 flex-1 rounded-2xl bg-cobalt px-4 py-2.5 text-white sm:flex-none">
            <p className="text-[11px] text-white/65">Omzet hari ini</p>
            <p className="tabular mt-0.5 font-mono text-lg font-semibold">
              {formatIDR(today.revenue)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-6">
        <section className="min-w-0" aria-labelledby="produk-title">
          <div className="rounded-3xl border border-line bg-white/75 p-3 sm:p-4">
            <h2 id="produk-title" className="sr-only">
              Daftar produk
            </h2>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative flex-1">
                <span className="sr-only">Cari produk</span>
                <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari produk atau kategori..."
                  className="h-11 w-full rounded-2xl border border-line bg-paper/60 pl-11 pr-10 text-sm outline-none transition placeholder:text-ink-soft/60 focus:border-cobalt focus:bg-white focus:ring-4 focus:ring-cobalt/10"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition hover:bg-white hover:text-ink"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </label>

              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {CATEGORIES.map((item) => {
                  const active = category === item;

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      aria-pressed={active}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-cobalt bg-cobalt text-white"
                          : "border-line bg-white text-ink-soft hover:border-cobalt/40 hover:text-ink"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">
                {filteredProducts.length}
              </span>{" "}
              produk
              {category !== "Semua" ? ` · ${category}` : ""}
            </p>
            {hasFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-cobalt transition hover:text-cobalt-deep"
              >
                Reset filter
              </button>
            ) : null}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={() => addProduct(product)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-3 flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white/60 px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper text-ink-soft">
                <PackageIcon className="h-6 w-6" />
              </span>
              <p className="mt-4 font-display text-lg font-bold">
                Produk tidak ditemukan
              </p>
              <p className="mt-1 max-w-xs text-sm leading-relaxed text-ink-soft">
                Coba kata kunci lain atau reset filter untuk melihat semua
                produk.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-deep"
              >
                Reset filter
              </button>
            </div>
          )}
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-24 h-[calc(100dvh-12rem)]">
            <CartContents
              lines={cart}
              subtotal={totals.subtotal}
              tax={totals.tax}
              total={totals.total}
              itemCount={totals.itemCount}
              onQtyChange={changeQuantity}
              onRemove={removeProduct}
              onClear={() => setCart([])}
              onPay={openPayment}
            />
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex w-full items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-left text-white"
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10">
            <BagIcon className="h-4 w-4" />
            {totals.itemCount > 0 ? (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[10px] font-bold text-ink">
                {totals.itemCount}
              </span>
            ) : null}
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] text-white/60">
              {totals.itemCount} item
            </span>
            <span className="tabular block font-mono text-sm font-semibold">
              {formatIDR(totals.total)}
            </span>
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1 text-sm font-semibold">
            Lihat struk
            <ChevronRightIcon className="h-4 w-4" />
          </span>
        </button>
      </div>

      {cartOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Tutup struk belanja"
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="absolute inset-x-0 bottom-0 top-14"
          >
            <div className="h-full p-3 pt-0">
              <CartContents
                lines={cart}
                subtotal={totals.subtotal}
                tax={totals.tax}
                total={totals.total}
                itemCount={totals.itemCount}
                onQtyChange={changeQuantity}
                onRemove={removeProduct}
                onClear={() => setCart([])}
                onPay={openPayment}
                onClose={() => setCartOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}

      {paymentOpen ? (
        <PaymentDialog
          total={totals.total}
          itemCount={totals.itemCount}
          onClose={() => setPaymentOpen(false)}
          onConfirm={confirmPayment}
        />
      ) : null}

      {receipt ? (
        <ReceiptDialog
          transaction={receipt}
          onClose={() => setReceipt(null)}
        />
      ) : null}
    </div>
  );
}
