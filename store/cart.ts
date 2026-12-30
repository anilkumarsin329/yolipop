import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct, type Pack, type Product } from "@/config/products";

export const MAX_QTY = 24;

interface Line {
  slug: string;
  packId: string;
  quantity: number;
}

interface CartState {
  lines: Line[];
  add: (slug: string, packId: string, quantity?: number) => void;
  setQuantity: (slug: string, packId: string, quantity: number) => void;
  remove: (slug: string, packId: string) => void;
  clear: () => void;
}

const same = (l: Line, slug: string, packId: string) => l.slug === slug && l.packId === packId;

/** Lives in localStorage. Only ids and quantities are stored, so prices always come from config. */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (slug, packId, quantity = 1) =>
        set(({ lines }) => {
          const existing = lines.find((l) => same(l, slug, packId));
          return {
            lines: existing
              ? lines.map((l) => (l === existing ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l))
              : [...lines, { slug, packId, quantity: Math.min(MAX_QTY, quantity) }],
          };
        }),
      setQuantity: (slug, packId, quantity) =>
        set(({ lines }) => ({
          lines: lines.map((l) => (same(l, slug, packId) ? { ...l, quantity: Math.min(MAX_QTY, Math.max(1, quantity)) } : l)),
        })),
      remove: (slug, packId) => set(({ lines }) => ({ lines: lines.filter((l) => !same(l, slug, packId)) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "yolipop-cart", version: 1 },
  ),
);

export interface CartItem {
  product: Product;
  pack: Pack;
  quantity: number;
  total: number;
}

const subscribe = () => () => {};
/** False during server render and hydration, so stored carts never cause a mismatch. */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

export function useCart() {
  const hydrated = useHydrated();
  const lines = useCartStore((s) => s.lines);
  const items: CartItem[] = [];
  if (hydrated) {
    for (const l of lines) {
      const product = getProduct(l.slug);
      const pack = product?.packs.find((p) => p.id === l.packId);
      if (product && pack) items.push({ product, pack, quantity: l.quantity, total: pack.price * l.quantity });
    }
  }
  return {
    hydrated,
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.total, 0),
  };
}
