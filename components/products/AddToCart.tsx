"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/utils";

export function AddToCart({ slug, name, packId = "single", quantity = 1, className, openCart = true }: { slug: string; name: string; packId?: string; quantity?: number; className?: string; openCart?: boolean }) {
  const add = useCartStore((s) => s.add);
  const open = useUI((s) => s.open);
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={cn("btn btn-grape", className)}
      onClick={() => {
        add(slug, packId, quantity);
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 1600);
        if (openCart) open("cart");
      }}
    >
      {added ? <Check size={18} strokeWidth={3} aria-hidden /> : <Plus size={18} strokeWidth={3} aria-hidden />}
      <span aria-live="polite">{added ? "Added" : "Add to cart"}</span>
      <span className="sr-only">: {name}</span>
    </button>
  );
}
