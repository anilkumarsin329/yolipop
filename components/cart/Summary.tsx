import type { ReactNode } from "react";
import { delivery, deliveryFor } from "@/config/products";
import { formatPrice } from "@/lib/utils";

export function Summary({ subtotal, children }: { subtotal: number; children?: ReactNode }) {
  const fee = deliveryFor(subtotal);
  return (
    <div className="rounded-[2rem] bg-lilac-tint p-6 md:p-8">
      <h2 className="title text-2xl">Summary</h2>
      {children}
      <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-2.5 tabular-nums [&_dd]:text-right">
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
        <dt>Delivery</dt>
        <dd>{fee ? formatPrice(fee) : "Free"}</dd>
        <dt className="title mt-3 border-t-2 border-plum/15 pt-4 text-2xl">Total</dt>
        <dd className="title mt-3 border-t-2 border-plum/15 pt-4 text-2xl">{formatPrice(subtotal + fee)}</dd>
      </dl>
      {fee > 0 && <p className="mt-3 text-sm">Free delivery on orders over {formatPrice(delivery.freeOver)}.</p>}
    </div>
  );
}
