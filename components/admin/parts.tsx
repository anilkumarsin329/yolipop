"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, CircleDot, PackageCheck, Search, Truck, X } from "lucide-react";
import type { OrderStatus } from "@/lib/admin/orders";
import { cn } from "@/lib/utils";
import { useToast } from "@/store/admin";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 md:mb-8">
      <h1 className="title text-4xl md:text-5xl">{title}</h1>
      {children && <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ title, action, children, className, flush }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cn("rounded-[1.75rem] bg-white", flush ? "py-5" : "p-5 md:p-6", className)}>
      {title && (
        <div className={cn("mb-4 flex min-h-9 items-center justify-between gap-4", flush && "px-5 md:px-6")}>
          <h2 className="title text-xl">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const statusLook: Record<OrderStatus, { label: string; Icon: typeof Check; className: string }> = {
  new: { label: "New", Icon: CircleDot, className: "bg-mango" },
  packed: { label: "Packed", Icon: PackageCheck, className: "bg-lilac-tint" },
  shipped: { label: "Shipped", Icon: Truck, className: "bg-lilac" },
  delivered: { label: "Delivered", Icon: Check, className: "bg-lime-tint" },
  cancelled: { label: "Cancelled", Icon: X, className: "bg-plum/10" },
};
export const statusLabel = (s: OrderStatus) => statusLook[s].label;

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, Icon, className } = statusLook[status];
  return (
    <span className={cn("label inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] whitespace-nowrap text-plum", className)}>
      <Icon size={14} strokeWidth={2.8} aria-hidden /> {label}
    </span>
  );
}

export function Segments<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 [scrollbar-width:none]">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={cn("label min-h-10 shrink-0 rounded-full px-4 transition-colors", o.value === value ? "bg-plum text-cream" : "hover:bg-lilac-tint")}>
          {o.label}
          {o.count !== undefined && <span className="ml-1.5 font-semibold tabular-nums opacity-75">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="relative w-full sm:w-72">
      <span className="sr-only">{label}</span>
      <Search size={18} strokeWidth={2.6} aria-hidden className="absolute top-1/2 left-4 -translate-y-1/2" />
      <input type="search" placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} className="field !min-h-12 !rounded-full !border-transparent !py-2 !pl-11 focus:!border-grape" />
    </label>
  );
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages < 2) return null;
  const button = "grid size-11 place-items-center rounded-full bg-lilac-tint transition-colors hover:bg-plum hover:text-cream disabled:pointer-events-none disabled:opacity-40";
  return (
    <nav aria-label="Pages" className="flex items-center justify-end gap-3 px-5 pt-4 md:px-6">
      <span className="label tabular-nums">
        Page {page + 1} of {pages}
      </span>
      <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => onChange(page - 1)} className={button}>
        <ChevronLeft size={20} strokeWidth={2.6} />
      </button>
      <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => onChange(page + 1)} className={button}>
        <ChevronRight size={20} strokeWidth={2.6} />
      </button>
    </nav>
  );
}

export function Empty({ title, copy, children }: { title: string; copy: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <p className="title text-2xl">{title}</p>
      <p className="max-w-sm">{copy}</p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function Toggle({ label, hint, checked, onChange, hideLabel }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; hideLabel?: boolean }) {
  return (
    <label className="relative z-10 flex min-h-11 cursor-pointer items-center justify-between gap-5">
      <span className={cn(hideLabel && "sr-only")}>
        <span className="label block">{label}</span>
        {hint && <span className="text-sm">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-plum/30 transition-colors duration-200 peer-checked:bg-grape peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-grape after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:transition-transform after:duration-300 after:ease-pop peer-checked:after:translate-x-5" />
    </label>
  );
}

export function Toaster() {
  const { toast, hide } = useToast();
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(hide, toast.undo ? 7000 : 3500);
    return () => window.clearTimeout(id);
  }, [toast, hide]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex justify-center">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div key={toast.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 32 }} className="label pointer-events-auto flex min-h-13 items-center gap-4 rounded-full bg-plum py-2 pr-3 pl-6 text-cream">
            {toast.text}
            {toast.undo ? (
              <button
                type="button"
                onClick={() => {
                  toast.undo!();
                  hide();
                }}
                className="min-h-9 rounded-full bg-mango px-4 text-plum hover:bg-cream"
              >
                Undo
              </button>
            ) : (
              <span className="w-3" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
