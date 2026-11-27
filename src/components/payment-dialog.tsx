"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { formatIDR } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";
import {
  CardIcon,
  CheckIcon,
  QrCodeIcon,
  WalletIcon,
  XIcon,
} from "@/components/icons";

type PaymentDialogProps = {
  total: number;
  itemCount: number;
  onClose: () => void;
  onConfirm: (method: PaymentMethod, cashReceived: number | null) => void;
};

const methods = [
  { id: "Tunai", label: "Tunai", icon: WalletIcon },
  { id: "QRIS", label: "QRIS", icon: QrCodeIcon },
  { id: "Kartu Debit", label: "Kartu debit", icon: CardIcon },
] as const;

export function PaymentDialog({
  total,
  itemCount,
  onClose,
  onConfirm,
}: PaymentDialogProps) {
  const [method, setMethod] = useState<PaymentMethod>("Tunai");
  const [cash, setCash] = useState("");

  const cashValue = Number(cash) || 0;
  const change = cashValue - total;
  const canPay = method !== "Tunai" || cashValue >= total;

  const quickAmounts = useMemo(() => {
    const rounded10 = Math.ceil(total / 10_000) * 10_000;
    const rounded50 = Math.ceil(total / 50_000) * 50_000;
    const rounded100 = Math.ceil(total / 100_000) * 100_000;

    return Array.from(
      new Set([total, rounded10, rounded50, rounded100].filter((v) => v >= total)),
    )
      .sort((a, b) => a - b)
      .slice(0, 4);
  }, [total]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPay) return;

    onConfirm(method, method === "Tunai" ? cashValue : null);
  }

  return (
    <Dialog
      open
      onClose={onClose}
      labelledBy="payment-title"
      className="max-w-md bg-white"
    >
      <form onSubmit={handleSubmit} className="flex max-h-[88dvh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-line p-5">
          <div>
            <h2 id="payment-title" className="font-display text-xl font-bold">
              Selesaikan pembayaran
            </h2>
            <p className="mt-0.5 text-sm text-ink-soft">
              {itemCount} item dalam struk ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pembayaran"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-paper hover:text-ink"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="rounded-2xl bg-ink p-4 text-white">
            <p className="text-xs text-white/60">Total tagihan</p>
            <p className="mt-1 font-mono text-3xl font-semibold tracking-tight">
              {formatIDR(total)}
            </p>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-semibold">Metode pembayaran</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {methods.map((item) => {
                const Icon = item.icon;
                const selected = method === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ${
                      selected
                        ? "border-cobalt bg-sky text-cobalt"
                        : "border-line bg-white text-ink-soft hover:border-cobalt/40 hover:text-ink"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {method === "Tunai" ? (
            <div className="mt-5">
              <label htmlFor="cash" className="text-sm font-semibold">
                Uang diterima
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-soft">
                  Rp
                </span>
                <input
                  id="cash"
                  name="cash"
                  type="number"
                  min={0}
                  step={500}
                  inputMode="numeric"
                  value={cash}
                  onChange={(event) => setCash(event.target.value)}
                  placeholder="0"
                  className="h-12 w-full rounded-xl border border-line bg-white pl-12 pr-4 font-mono text-lg font-semibold text-ink outline-none transition placeholder:text-ink-soft/40 focus:border-cobalt focus:ring-4 focus:ring-cobalt/10"
                />
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setCash(String(amount))}
                    className="rounded-full border border-line bg-paper/70 px-2.5 py-1 font-mono text-[11px] text-ink-soft transition hover:border-cobalt/40 hover:text-cobalt"
                  >
                    {amount === total ? "Uang pas" : formatIDR(amount)}
                  </button>
                ))}
              </div>

              <div
                aria-live="polite"
                className={`mt-3 rounded-xl px-3.5 py-3 text-sm ${
                  cashValue === 0
                    ? "bg-paper text-ink-soft"
                    : cashValue < total
                      ? "bg-coral/5 text-coral"
                      : "bg-mint text-mint-ink"
                }`}
              >
                {cashValue === 0
                  ? "Masukkan nominal uang tunai."
                  : cashValue < total
                    ? `Uang kurang ${formatIDR(total - cashValue)}.`
                    : `Kembalian ${formatIDR(change)}.`}
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-line bg-paper p-4">
              <div className="flex gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-cobalt">
                  {method === "QRIS" ? (
                    <QrCodeIcon className="h-5 w-5" />
                  ) : (
                    <CardIcon className="h-5 w-5" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {method === "QRIS" ? "QRIS statis" : "Mesin EDC"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {method === "QRIS"
                      ? "Tunjukkan QRIS ke pelanggan, lalu tandai lunas setelah pembayaran masuk."
                      : "Proses kartu di mesin EDC, lalu tandai lunas setelah transaksi berhasil."}
                  </p>
                </div>
              </div>
              <p className="mt-3 rounded-lg bg-white px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
                Mode demo: belum terhubung ke payment gateway. Konfirmasi manual
                tetap dicatat di struk.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-line p-4">
          <button
            type="submit"
            disabled={!canPay}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cobalt px-4 text-sm font-semibold text-white transition hover:bg-cobalt-deep disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CheckIcon className="h-4 w-4" />
            Selesaikan pembayaran
          </button>
          <p className="mt-2 text-center text-[11px] text-ink-soft">
            Struk dibuat otomatis setelah pembayaran dikonfirmasi.
          </p>
        </div>
      </form>
    </Dialog>
  );
}
