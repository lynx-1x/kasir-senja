import type { Product } from "@/lib/types";
import { CATEGORY_ACCENT, CATEGORY_TINT } from "@/lib/products";
import { formatIDR } from "@/lib/format";
import { PlusIcon } from "@/components/icons";

export function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="group flex flex-col rounded-2xl border border-line bg-white p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-cobalt/50 hover:shadow-[0_12px_30px_-14px_rgba(11,31,42,0.3)] active:translate-y-0"
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="grid h-14 w-14 place-items-center rounded-2xl text-[26px]"
          style={{ backgroundColor: CATEGORY_TINT[product.category] }}
          aria-hidden="true"
        >
          {product.emoji}
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full border border-line bg-paper text-ink-soft transition group-hover:border-cobalt group-hover:bg-cobalt group-hover:text-white">
          <PlusIcon className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: CATEGORY_ACCENT[product.category] }}
          />
          <span className="text-[11px] text-ink-soft">{product.category}</span>
        </div>

        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-snug">
          {product.name}
        </h3>

        <div className="mt-2 flex items-baseline justify-between gap-1">
          <span className="font-mono text-sm font-semibold">
            {formatIDR(product.price)}
          </span>
          <span className="text-[11px] text-ink-soft">/{product.unit}</span>
        </div>
      </div>
    </button>
  );
}
