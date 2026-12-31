"use client";

import { AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { formatDate, formatTime } from "@/lib/admin/format";
import type { Order, OrderStatus } from "@/lib/admin/orders";
import { cn, formatPrice } from "@/lib/utils";
import { useAdmin, useToast } from "@/store/admin";
import { StatusBadge, statusLabel } from "./parts";

const steps: OrderStatus[] = ["new", "packed", "shipped", "delivered"];

export function OrderSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {order && (
        <Sheet key="order" side="right" label={`Order ${order.id}`} onClose={onClose}>
          <Detail order={order} />
        </Sheet>
      )}
    </AnimatePresence>
  );
}

function Detail({ order }: { order: Order }) {
  const setStatus = useAdmin((s) => s.setOrderStatus);
  const show = useToast((s) => s.show);
  const at = steps.indexOf(order.status);
  const next = at >= 0 ? steps[at + 1] : undefined;
  const move = (status: OrderStatus) => {
    const before = order.status;
    setStatus(order.id, status);
    show(`${order.id} marked as ${statusLabel(status).toLowerCase()}`, () => setStatus(order.id, before));
  };

  return (
    <div className="flex min-h-full flex-col p-6">
      <h2 className="title pr-14 text-3xl">{order.id}</h2>
      <p className="mt-2 mb-3">
        {formatDate(order.placed)}, {formatTime(order.placed)}
      </p>
      <div>
        <StatusBadge status={order.status} />
      </div>

      {at >= 0 && (
        <ol className="mt-6 grid grid-cols-4" aria-label="Progress">
          {steps.map((s, i) => (
            <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
              {i > 0 && <span aria-hidden className={cn("absolute top-3.5 right-1/2 h-1 w-full -translate-y-1/2", i <= at ? "bg-grape" : "bg-lilac-tint")} />}
              <span className={cn("relative z-10 grid size-7 place-items-center rounded-full", i <= at ? "bg-grape text-cream" : "bg-lilac-tint")}>{i <= at && <Check size={16} strokeWidth={3.2} aria-hidden />}</span>
              <span className="label text-[0.8125rem]">{statusLabel(s)}</span>
            </li>
          ))}
        </ol>
      )}

      <h3 className="label mt-8">Items</h3>
      <ul className="mt-2 divide-y divide-plum/12">
        {order.lines.map((l) => (
          <li key={l.slug + l.packLabel} className="flex items-baseline justify-between gap-4 py-3">
            <span>
              <span className="label block">{l.name}</span>
              <span className="text-sm">
                {l.packLabel} x {l.quantity}
              </span>
            </span>
            <span className="tabular-nums">{formatPrice(l.price * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 border-t-2 border-plum/15 pt-4 tabular-nums [&_dd]:text-right">
        <dt>Subtotal</dt>
        <dd>{formatPrice(order.subtotal)}</dd>
        <dt>Delivery</dt>
        <dd>{order.delivery ? formatPrice(order.delivery) : "Free"}</dd>
        <dt className="title pt-1 text-xl">Total</dt>
        <dd className="title pt-1 text-xl">{formatPrice(order.total)}</dd>
      </dl>

      <h3 className="label mt-8 mb-1">Customer</h3>
      <p>{order.customer.name}</p>
      <p>{order.customer.email}</p>
      <p>{order.customer.city}</p>
      <p className="mt-3">Payment: {order.payment}</p>

      <div className="sticky bottom-0 -mx-6 mt-auto -mb-6 flex flex-col gap-2 bg-cream px-6 pt-5 pb-6">
        {next && (
          <button type="button" onClick={() => move(next)} className="btn btn-grape w-full">
            Mark as {statusLabel(next).toLowerCase()}
          </button>
        )}
        {(order.status === "new" || order.status === "packed") && (
          <button type="button" onClick={() => move("cancelled")} className="btn btn-line w-full">
            Cancel order
          </button>
        )}
        {order.status === "cancelled" && (
          <button type="button" onClick={() => move("new")} className="btn btn-plum w-full">
            Reopen order
          </button>
        )}
      </div>
    </div>
  );
}
