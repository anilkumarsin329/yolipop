"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Quantity } from "@/components/ui/Quantity";
import { cutout } from "@/config/products";
import { formatPrice } from "@/lib/utils";
import { useCartStore, type CartItem } from "@/store/cart";

export function CartLines({ items, onNavigate }: { items: CartItem[]; onNavigate?: () => void }) {
  const { setQuantity, remove } = useCartStore.getState();
  return (
    <ul className="flex flex-col">
      <AnimatePresence initial={false}>
        {items.map(({ product, pack, quantity, total }) => (
          <motion.li key={`${product.slug}-${pack.id}`} layout exit={{ opacity: 0, x: 60 }} className="flex gap-4 border-b-2 border-plum/10 py-5 last:border-0">
            <Link href={`/products/${product.slug}`} onClick={onNavigate} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl" style={{ background: product.flavour.bg }}>
              <Image src={cutout(product).src} alt="" fill sizes="96px" className="object-contain p-2" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={`/products/${product.slug}`} onClick={onNavigate} className="title text-lg leading-tight hover:text-grape">
                    {product.name}
                  </Link>
                  <p className="text-sm text-plum/75">{pack.label}</p>
                </div>
                <p className="label tabular-nums">{formatPrice(total)}</p>
              </div>
              <div className="flex items-center justify-between">
                <Quantity small value={quantity} label={product.name} onChange={(n) => setQuantity(product.slug, pack.id, n)} />
                <button type="button" aria-label={`Remove ${product.name}, ${pack.label}`} onClick={() => remove(product.slug, pack.id)} className="grid size-11 place-items-center rounded-full text-plum/75 transition-colors hover:bg-bubble-tint hover:text-plum">
                  <Trash2 size={18} strokeWidth={2.4} />
                </button>
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
