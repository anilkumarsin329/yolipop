"use client";

import Link from "next/link";
import { useCart } from "@/store/cart";
import { CartLines } from "./CartLines";
import { EmptyCart } from "./EmptyCart";
import { Summary } from "./Summary";

export function CartPage() {
  const { hydrated, items, subtotal } = useCart();
  if (!hydrated) return <div className="min-h-96" aria-busy="true" />;
  if (!items.length) return <EmptyCart />;
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <CartLines items={items} />
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Summary subtotal={subtotal} />
        <Link href="/checkout" className="btn btn-grape mt-4 w-full">
          Continue to checkout
        </Link>
        <Link href="/shop" className="label mt-2 block py-3 text-center underline decoration-2 underline-offset-4 hover:text-grape">
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
