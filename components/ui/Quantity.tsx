"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/store/cart";
import { cn } from "@/lib/utils";

export function Quantity({ value, onChange, label, small }: { value: number; onChange: (n: number) => void; label: string; small?: boolean }) {
  const size = small ? "size-10" : "size-12";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-full bg-white ring-2 ring-plum/15">
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className={cn(size, "grid place-items-center rounded-full transition-colors hover:bg-lilac-tint disabled:opacity-35")}>
        <Minus size={17} strokeWidth={3} />
      </button>
      <span aria-live="polite" className="label min-w-7 text-center tabular-nums">
        {value}
      </span>
      <button type="button" aria-label="Increase quantity" disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)} className={cn(size, "grid place-items-center rounded-full transition-colors hover:bg-lilac-tint disabled:opacity-35")}>
        <Plus size={17} strokeWidth={3} />
      </button>
    </div>
  );
}
