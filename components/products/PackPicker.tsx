"use client";

import type { Product } from "@/config/products";
import { formatPrice } from "@/lib/utils";

export function PackPicker({ product, value, onChange, name }: { product: Product; value: string; onChange: (id: string) => void; name: string }) {
  return (
    <fieldset>
      <legend className="label mb-2">Pack size</legend>
      <div className="grid grid-cols-3 gap-2">
        {product.packs.map((p) => (
          <label key={p.id} className="cursor-pointer rounded-2xl bg-white p-3 text-center ring-2 ring-plum/15 transition-[box-shadow,background-color] has-checked:bg-plum has-checked:text-cream has-checked:ring-plum has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grape">
            <input type="radio" name={name} value={p.id} checked={value === p.id} onChange={() => onChange(p.id)} className="sr-only" />
            <span className="label block leading-tight">{p.label}</span>
            <span className="text-sm tabular-nums">{formatPrice(p.price)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
