import { useMemo, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seed, type AdminProduct, type AdminSettings, type Discount, type ReviewState } from "@/config/admin";
import { buildOrders, type Order, type OrderStatus } from "@/lib/admin/orders";

type Data = ReturnType<typeof seed>;
interface AdminState extends Data {
  signedIn: boolean;
  /** Status changes made here, by order id */
  orderStatus: Record<string, OrderStatus>;
  signIn: () => void;
  signOut: () => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  saveProduct: (product: AdminProduct) => void;
  setProducts: (products: AdminProduct[]) => void;
  setDiscounts: (discounts: Discount[]) => void;
  setReview: (id: string, state: ReviewState) => void;
  setSettings: (settings: AdminSettings) => void;
  reset: () => void;
}

/** Demo admin data. Lives in this browser's localStorage and nowhere else. */
export const useAdmin = create<AdminState>()(
  persist(
    (set) => ({
      ...seed(),
      signedIn: false,
      orderStatus: {},
      signIn: () => set({ signedIn: true }),
      signOut: () => set({ signedIn: false }),
      setOrderStatus: (id, status) => set((s) => ({ orderStatus: { ...s.orderStatus, [id]: status } })),
      saveProduct: (product) =>
        set((s) => ({ products: s.products.some((p) => p.slug === product.slug) ? s.products.map((p) => (p.slug === product.slug ? product : p)) : [...s.products, product] })),
      setProducts: (products) => set({ products }),
      setDiscounts: (discounts) => set({ discounts }),
      setReview: (id, state) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, state } : r)) })),
      setSettings: (settings) => set({ settings }),
      reset: () => set({ ...seed(), orderStatus: {} }),
    }),
    { name: "yolipop-admin", version: 1 },
  ),
);

/** Demo orders with any status changes applied. `now` stays fixed while the page is open. */
export function useOrders(): { orders: Order[]; now: number } {
  const [now] = useState(() => Date.now());
  const changed = useAdmin((s) => s.orderStatus);
  const base = useMemo(() => buildOrders(now), [now]);
  const orders = useMemo(() => base.map((o) => (changed[o.id] ? { ...o, status: changed[o.id] } : o)), [base, changed]);
  return { orders, now };
}

interface Toast {
  id: number;
  text: string;
  undo?: () => void;
}
export const useToast = create<{ toast: Toast | null; show: (text: string, undo?: () => void) => void; hide: () => void }>((set) => ({
  toast: null,
  show: (text, undo) => set((s) => ({ toast: { id: (s.toast?.id ?? 0) + 1, text, undo } })),
  hide: () => set({ toast: null }),
}));
