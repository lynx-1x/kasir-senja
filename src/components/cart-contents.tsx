"use client";

import type { CartLine } from "@/lib/types";
import { formatIDR } from "@/lib/format";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ReceiptIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";

type CartContentsProps = {
  lines: CartLine[];
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  onQtyChange: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  onPay: () => void;
  onClose?: () => void;
};

export function CartContents({
  lines,
  subtotal,
  tax,
  total,
  itemCount,
  onQtyChange,
  onRemove,
  onClear,
  onPay,
  onClose,
}: CartContentsProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_18px_50px_-30px_rgba(11,31,42,0.35)]">
      <div className="flex items-center justify-between gap-2 border-b border-dashed border-line px-5 py-4">
        <div>
          <h2 id="cart-title" className="font-display text-lg font-bold">
            Struk belanja
          </h2>
          <p className="text-xs text-ink-soft" aria-live="polite">
            {itemCount} item · {lines.length} produk
          </p>
        </div>

        <div className="flex items-center gap-1">
          {lines.length > 0 ? (
            <button
              type="button"
              onClick={onClear}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-coral/5 hover:text-coral"
            >
              <TrashIcon className="h-3.5 w-3.5" />
              Kosongkan
            </button>
          ) : null}

          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup struk"
              className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-paper hover:text-ink"
            >
              <XIcon className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-sky text-cobalt">
            <ReceiptIcon className="h-7 w-7" />
          </span>
          <p className="mt-4 font-display text-lg font-bold">
            Struk masih kosong
          </p>
          <p className="mt-1 max-w-[230px] text-sm leading-relaxed text-ink-soft">
            Pilih produk untuk mulai transaksi. Jumlah bisa diubah di sini.
          </p>
        </div>
      ) : (
        <ul className="flex-1 divide-y divide-dashed divide-line overflow-y-auto px-5">
          {lines.map((line) => (
            <li key={line.product.id} className="py-3.5">
              <div className="flex gap-3">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg"
                  style={{ backgroundColor: "#f4f6f1" }}
                  aria-hidden="true"
                >
                  {line.product.emoji}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {line.product.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-soft">
                        {formatIDR(line.product.price)} / {line.product.unit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(line.product.id)}
                      aria-label={`Hapus ${line.product.name}`}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-soft/60 transition hover:bg-coral/5 hover:text-coral"
                    >
                      <XIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-full border border-line bg-paper/60">
                      <button
                        type="button"
                        onClick={() =>
                          onQtyChange(line.product.id, line.qty - 1)
                        }
                        aria-label={`Kurangi ${line.product.name}`}
                        className="grid h-7 w-7 place-items-center rounded-full text-ink-soft transition hover:bg-white hover:text-ink"
                      >
                        <MinusIcon className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-semibold">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onQtyChange(line.product.id, line.qty + 1)
                        }
                        aria-label={`Tambah ${line.product.name}`}
                        className="grid h-7 w-7 place-items-center rounded-full text-ink-soft transition hover:bg-white hover:text-ink"
                      >
                        <PlusIcon className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="font-mono text-xs font-semibold">
                      {formatIDR(line.product.price * line.qty)}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-dashed border-line bg-[#fbfcf8] px-5 py-4">
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="font-mono">{formatIDR(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink-soft">Pajak 11%</dt>
            <dd className="font-mono">{formatIDR(tax)}</dd>
          </div>
        </dl>

        <div className="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3">
          <span className="font-display text-base font-bold">Total</span>
          <span className="font-mono text-2xl font-semibold tracking-tight">
            {formatIDR(total)}
          </span>
        </div>

        <button
          type="button"
          onClick={onPay}
          disabled={lines.length === 0}
          className="mt-4 flex h-12 w-full items-center justify-between gap-3 rounded-2xl bg-sun px-4 text-sm font-semibold text-ink transition hover:bg-[#ffd45f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>Bayar</span>
          <span className="flex items-center gap-2">
            <span className="font-mono text-sm">{formatIDR(total)}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </span>
        </button>

        <p className="mt-2 text-center text-[11px] text-ink-soft">
          Tunai · QRIS · Kartu debit
        </p>
      </div>
    </div>
  );
}
