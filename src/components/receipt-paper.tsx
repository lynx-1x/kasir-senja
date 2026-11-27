import type { Transaction } from "@/lib/types";
import { formatDateTime, formatIDR } from "@/lib/format";
import { Barcode } from "@/components/icons";

export function ReceiptPaper({ transaction }: { transaction: Transaction }) {
  return (
    <article className="receipt-print mx-auto w-full max-w-[340px] rounded-2xl border border-line bg-white p-5 font-mono text-[11px] leading-relaxed text-ink shadow-sm">
      <header className="text-center">
        <div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-cobalt font-display text-lg font-extrabold text-white">
          K
        </div>
        <h3 className="mt-2 font-display text-lg font-bold tracking-tight">
          KasirKu
        </h3>
        <p className="text-[10px] text-ink-soft">
          Minimarket demo · Cabang Jakarta
        </p>
        <p className="mt-1 text-[10px] text-ink-soft">
          {formatDateTime(transaction.createdAt)}
        </p>
      </header>

      <div className="my-3 border-t border-dashed border-ink/25" />

      <div className="space-y-0.5 text-[10px] text-ink-soft">
        <div className="flex justify-between gap-3">
          <span>No. struk</span>
          <span className="text-ink">{transaction.number}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Kasir</span>
          <span className="text-ink">{transaction.cashier}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Metode</span>
          <span className="text-ink">{transaction.method}</span>
        </div>
      </div>

      <div className="my-3 border-t border-dashed border-ink/25" />

      <ul className="space-y-2">
        {transaction.items.map((item) => (
          <li key={item.productId}>
            <div className="flex justify-between gap-3">
              <span className="min-w-0 truncate">{item.name}</span>
              <span className="shrink-0">
                {formatIDR(item.price * item.qty)}
              </span>
            </div>
            <div className="text-[10px] text-ink-soft">
              {item.qty} × {formatIDR(item.price)}
            </div>
          </li>
        ))}
      </ul>

      <div className="my-3 border-t border-dashed border-ink/25" />

      <dl className="space-y-1">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Subtotal</dt>
          <dd>{formatIDR(transaction.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Pajak 11%</dt>
          <dd>{formatIDR(transaction.tax)}</dd>
        </div>
        <div className="mt-1 flex justify-between gap-3 border-t border-ink/15 pt-1 text-sm font-bold">
          <dt>Total</dt>
          <dd>{formatIDR(transaction.total)}</dd>
        </div>

        {transaction.method === "Tunai" &&
        transaction.cashReceived !== null ? (
          <>
            <div className="flex justify-between gap-3 pt-1">
              <dt className="text-ink-soft">Tunai</dt>
              <dd>{formatIDR(transaction.cashReceived)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Kembali</dt>
              <dd>{formatIDR(transaction.change ?? 0)}</dd>
            </div>
          </>
        ) : null}
      </dl>

      <div className="my-3 border-t border-dashed border-ink/25" />

      <div className="flex justify-center py-2">
        <span className="rotate-[-6deg] rounded border-2 border-mint-ink px-3 py-1 font-display text-sm font-extrabold tracking-[0.2em] text-mint-ink">
          LUNAS
        </span>
      </div>

      <p className="mt-2 text-center text-[10px] leading-relaxed text-ink-soft">
        Terima kasih sudah belanja.
        <br />
        Simpan struk ini sebagai bukti pembayaran.
      </p>

      <div className="mt-3 flex justify-center">
        <Barcode className="h-7 text-ink/80" />
      </div>
      <p className="mt-1 text-center text-[9px] tracking-[0.25em] text-ink-soft">
        {transaction.number}
      </p>
    </article>
  );
}
