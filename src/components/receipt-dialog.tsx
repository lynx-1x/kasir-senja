"use client";

import { Dialog } from "@/components/dialog";
import { ReceiptPaper } from "@/components/receipt-paper";
import type { Transaction } from "@/lib/types";
import {
  ArrowRightIcon,
  CheckIcon,
  PrinterIcon,
  ReceiptIcon,
  XIcon,
} from "@/components/icons";

type ReceiptDialogProps = {
  transaction: Transaction;
  onClose: () => void;
  variant?: "success" | "detail";
};

export function ReceiptDialog({
  transaction,
  onClose,
  variant = "success",
}: ReceiptDialogProps) {
  const success = variant === "success";

  return (
    <Dialog
      open
      onClose={onClose}
      labelledBy="receipt-title"
      className="max-w-md bg-white"
    >
      <div className="flex max-h-[88dvh] flex-col">
        <div className="no-print flex items-start justify-between gap-3 border-b border-line p-5">
          <div className="flex gap-3">
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
                success ? "bg-mint text-mint-ink" : "bg-sky text-cobalt"
              }`}
            >
              {success ? (
                <CheckIcon className="h-5 w-5" />
              ) : (
                <ReceiptIcon className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 id="receipt-title" className="font-display text-xl font-bold">
                {success ? "Pembayaran berhasil" : "Detail transaksi"}
              </h2>
              <p className="mt-0.5 text-sm text-ink-soft">
                {success
                  ? "Struk siap dicetak atau disimpan."
                  : "Struk dari riwayat transaksi."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-paper hover:text-ink"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto bg-paper p-4 sm:p-5">
          <ReceiptPaper transaction={transaction} />
        </div>

        <div className="no-print flex gap-2 border-t border-line p-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-semibold transition hover:border-cobalt hover:text-cobalt"
          >
            <PrinterIcon className="h-4 w-4" />
            Cetak struk
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-cobalt text-sm font-semibold text-white transition hover:bg-cobalt-deep"
          >
            {success ? "Transaksi baru" : "Tutup"}
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Dialog>
  );
}
