"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ReceiptDialog } from "@/components/receipt-dialog";
import {
  ChevronRightIcon,
  ReceiptIcon,
  TrashIcon,
  TrendUpIcon,
  BagIcon,
} from "@/components/icons";
import { formatDateTime, formatIDR } from "@/lib/format";
import { clearTransactions, summarizeTransactions } from "@/lib/transactions";
import { useHydrated, useTransactions } from "@/lib/use-transactions";
import type { Transaction } from "@/lib/types";

function StatCard({
  label,
  value,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3.5 ${
        accent
          ? "border-cobalt bg-cobalt text-white"
          : "border-line bg-white text-ink"
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`grid h-7 w-7 place-items-center rounded-lg ${
            accent ? "bg-white/15 text-white" : "bg-sky text-cobalt"
          }`}
        >
          {icon}
        </span>
        <p
          className={`text-[11px] ${accent ? "text-white/65" : "text-ink-soft"}`}
        >
          {label}
        </p>
      </div>
      <p className="tabular mt-2 font-mono text-xl font-semibold tracking-tight">
        {value}
      </p>
    </div>
  );
}

export function HistoryScreen() {
  const transactions = useTransactions();
  const hydrated = useHydrated();
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const summary = useMemo(
    () => summarizeTransactions(transactions),
    [transactions],
  );

  function handleClear() {
    clearTransactions();
    setConfirmClear(false);
  }

  const hasTransactions = hydrated && transactions.length > 0;

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Riwayat
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Semua transaksi yang tercatat di perangkat ini.
          </p>
        </div>

        {hasTransactions ? (
          confirmClear ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-coral/20 bg-coral/5 px-3 py-2">
              <span className="text-xs text-coral">
                Hapus semua transaksi?
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-semibold text-coral underline underline-offset-2"
              >
                Ya, hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-xs font-semibold text-ink-soft"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex items-center gap-1.5 self-start rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink-soft transition hover:border-coral/40 hover:text-coral"
            >
              <TrashIcon className="h-3.5 w-3.5" />
              Hapus riwayat
            </button>
          )
        ) : null}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Total transaksi"
          value={String(summary.count)}
          icon={<BagIcon className="h-3.5 w-3.5" />}
        />
        <StatCard
          label="Omzet"
          value={formatIDR(summary.revenue)}
          icon={<TrendUpIcon className="h-3.5 w-3.5" />}
          accent
        />
        <StatCard
          label="Rata-rata transaksi"
          value={formatIDR(summary.average)}
          icon={<ReceiptIcon className="h-3.5 w-3.5" />}
        />
      </div>

      <div className="mt-5 overflow-hidden rounded-3xl border border-line bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <h2 className="font-display text-lg font-bold">
            Transaksi terbaru
          </h2>
          <span className="text-[11px] text-ink-soft">
            {!hydrated ? "Memuat..." : `${transactions.length} transaksi`}
          </span>
        </div>

        {!hydrated ? (
          <div className="divide-y divide-line">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-3 px-4 py-4 sm:px-5"
              >
                <div className="h-11 w-11 rounded-xl bg-paper-deep" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded bg-paper-deep" />
                  <div className="h-3 w-48 rounded bg-paper-deep" />
                </div>
                <div className="h-4 w-16 rounded bg-paper-deep" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-sky text-cobalt">
              <ReceiptIcon className="h-7 w-7" />
            </span>
            <p className="mt-4 font-display text-lg font-bold">
              Belum ada transaksi
            </p>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-ink-soft">
              Transaksi yang selesai akan muncul di sini, lengkap dengan struk
              yang bisa dicetak ulang.
            </p>
            <Link
              href="/kasir"
              className="mt-4 rounded-xl bg-cobalt px-4 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-deep"
            >
              Mulai jualan
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {transactions.map((transaction) => (
              <li key={transaction.id}>
                <button
                  type="button"
                  onClick={() => setSelected(transaction)}
                  className="group flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-paper/60 sm:px-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky text-cobalt">
                    <ReceiptIcon className="h-5 w-5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold">
                        {transaction.number}
                      </span>
                      <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] text-ink-soft">
                        {transaction.method}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-ink-soft">
                      {transaction.items
                        .map((item) => `${item.qty}× ${item.name}`)
                        .join(", ")}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-ink-soft/70">
                      {formatDateTime(transaction.createdAt)}
                    </span>
                  </span>

                  <span className="shrink-0 text-right">
                    <span className="tabular block font-mono text-sm font-semibold">
                      {formatIDR(transaction.total)}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-ink-soft">
                      {transaction.items.length} produk
                    </span>
                  </span>

                  <ChevronRightIcon className="hidden h-4 w-4 shrink-0 text-ink-soft/50 transition group-hover:text-cobalt sm:block" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected ? (
        <ReceiptDialog
          transaction={selected}
          onClose={() => setSelected(null)}
          variant="detail"
        />
      ) : null}
    </div>
  );
}
