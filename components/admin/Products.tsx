"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { Pencil, Plus } from "lucide-react";
import type { AdminProduct } from "@/config/admin";
import { formatNumber } from "@/lib/admin/format";
import { cn, formatPrice } from "@/lib/utils";
import { useAdmin, useToast } from "@/store/admin";
import { PageHead, Toggle } from "./parts";
import { ProductSheet } from "./ProductSheet";

const blank: AdminProduct = { slug: "", name: "", tagline: "", description: "", prices: { single: 99, six: 549, twelve: 999 }, stock: 0, visible: false, image: null, color: "#7ED957", added: true };

export function Products() {
  const { products, settings, saveProduct } = useAdmin();
  const show = useToast((s) => s.show);
  const [editing, setEditing] = useState<AdminProduct | null>(null);

  return (
    <>
      <PageHead title="Products">
        <button type="button" onClick={() => setEditing(blank)} className="btn btn-sm btn-grape">
          <Plus size={18} strokeWidth={3} aria-hidden /> Add product
        </button>
      </PageHead>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 xl:gap-5">
        {products.map((p) => {
          const low = p.stock < settings.lowStock;
          return (
            <li key={p.slug} className="flex flex-col overflow-hidden rounded-[1.75rem] bg-white">
              <div className={cn("relative h-52 transition-opacity", !p.visible && "opacity-45")} style={{ background: p.color }}>
                {p.image ? <Image src={p.image} alt="" fill sizes="(min-width: 1280px) 28vw, (min-width: 640px) 45vw, 92vw" className="object-contain p-4" /> : <span className="label absolute inset-0 grid place-items-center">No image yet</span>}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="title text-2xl break-words">{p.name}</h2>
                <p className="mt-1">{p.tagline}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 tabular-nums">
                  {(
                    [
                      ["Single", p.prices.single],
                      ["Pack of 6", p.prices.six],
                      ["Pack of 12", p.prices.twelve],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-sm">{k}</dt>
                      <dd className="label">{formatPrice(v)}</dd>
                    </div>
                  ))}
                </dl>
                <p className={cn("label mt-4 self-start rounded-full px-3 py-1.5 tabular-nums", low ? "bg-bubble" : "bg-lime-tint")}>
                  {p.stock === 0 ? "Out of stock" : `${formatNumber(p.stock)} cans${low ? ", running low" : " in stock"}`}
                </p>
                <div className="mt-auto flex items-center justify-between gap-4 pt-5">
                  <Toggle
                    label="Visible"
                    checked={p.visible}
                    onChange={(visible) => {
                      saveProduct({ ...p, visible });
                      show(`${p.name} is now ${visible ? "visible" : "hidden"}`);
                    }}
                  />
                  <button type="button" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} className="btn btn-sm btn-line">
                    <Pencil size={15} strokeWidth={2.6} aria-hidden /> Edit
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <AnimatePresence>{editing && <ProductSheet key="product" product={editing} onClose={() => setEditing(null)} />}</AnimatePresence>
    </>
  );
}
