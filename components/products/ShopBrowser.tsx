"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Search } from "lucide-react";
import { moods, products, searchProducts } from "@/config/products";
import { cn } from "@/lib/utils";
import { ProductCard } from "./ProductCard";

export function ShopBrowser() {
  const [mood, setMood] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const list = searchProducts(query, mood ? products.filter((p) => p.moods.includes(mood)) : products);
  const reset = () => {
    setMood(null);
    setQuery("");
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by mood" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          {[null, ...moods].map((m) => (
            <button key={m ?? "all"} type="button" aria-pressed={mood === m} onClick={() => setMood(m)} className={cn("label min-h-11 shrink-0 rounded-full px-5 transition-colors", mood === m ? "bg-plum text-cream" : "bg-white hover:bg-mango")}>
              {m ?? "All flavours"}
            </button>
          ))}
        </div>
        <label className="relative w-full shrink-0 lg:w-72">
          <span className="sr-only">Search flavours</span>
          <Search size={19} strokeWidth={2.6} aria-hidden className="absolute top-1/2 left-5 -translate-y-1/2" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search flavours" className="field !rounded-full !pl-13" />
        </label>
      </div>
      <p aria-live="polite" className="label mt-6">
        {list.length} {list.length === 1 ? "flavour" : "flavours"}
      </p>
      <MotionConfig reducedMotion="user">
        <motion.ul layout className="mt-5 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => (
              <motion.li key={p.slug} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
                <ProductCard product={p} priority={i < 2} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </MotionConfig>
      {list.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <p className="title text-4xl">No flavours match that</p>
          <p>Try a fruit, a mood, or start over.</p>
          <button type="button" onClick={reset} className="btn btn-grape">
            Show all flavours
          </button>
        </div>
      )}
    </div>
  );
}
