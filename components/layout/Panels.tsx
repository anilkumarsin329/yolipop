"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { CartLines } from "@/components/cart/CartLines";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { Sheet } from "@/components/ui/Sheet";
import { cutout, delivery, getProduct, searchProducts } from "@/config/products";
import { mainNav } from "@/config/site";
import { useDialog } from "@/hooks/useDialog";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";

const QuickView = dynamic(() => import("@/components/products/QuickView").then((m) => m.QuickView));

export function Panels() {
  const { panel, quickView, close } = useUI();
  const pathname = usePathname();
  useEffect(() => close(), [pathname, close]);
  const product = quickView ? getProduct(quickView) : undefined;

  return (
    <MotionConfig reducedMotion="user">
    <AnimatePresence>
      {panel === "cart" && <CartPanel key="cart" onClose={close} />}
      {panel === "search" && <SearchPanel key="search" onClose={close} />}
      {panel === "account" && <AccountPanel key="account" onClose={close} />}
      {panel === "menu" && <MenuPanel key="menu" onClose={close} />}
      {product && (
        <Sheet key="quick" side="center" label={`${product.name} quick view`} onClose={close}>
          <QuickView product={product} onClose={close} />
        </Sheet>
      )}
    </AnimatePresence>
    </MotionConfig>
  );
}

function CartPanel({ onClose }: { onClose: () => void }) {
  const { items, count, subtotal } = useCart();
  const left = delivery.freeOver - subtotal;
  return (
    <Sheet side="right" label="Shopping cart" onClose={onClose}>
      <div className="flex min-h-full flex-col p-6">
        <h2 className="title pr-14 text-3xl">Your cart{count > 0 && ` (${count})`}</h2>
        {items.length === 0 ? (
          <EmptyCart onNavigate={onClose} />
        ) : (
          <>
            <div className="mt-5 rounded-2xl bg-lilac-tint p-4">
              <p className="label">{left > 0 ? `${formatPrice(left)} away from free delivery` : "You've got free delivery"}</p>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white">
                <motion.div className="h-full origin-left rounded-full bg-grape" initial={false} animate={{ scaleX: Math.min(1, subtotal / delivery.freeOver) }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
              </div>
            </div>
            <CartLines items={items} onNavigate={onClose} />
            <div className="sticky bottom-0 -mx-6 mt-auto -mb-6 bg-cream px-6 pt-4 pb-6">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="label">Subtotal</span>
                <span className="title text-3xl tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <Link href="/checkout" onClick={onClose} className="btn btn-grape w-full">
                Checkout
              </Link>
              <Link href="/cart" onClick={onClose} className="label mt-1 block py-3 text-center underline decoration-2 underline-offset-4 hover:text-grape">
                View full cart
              </Link>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const results = searchProducts(query);
  return (
    <Sheet side="top" label="Search" onClose={onClose}>
      <div className="shell py-8 sm:py-12">
        <label className="flex items-center gap-4 border-b-4 border-plum pr-14 pb-3">
          <Search className="shrink-0" size={30} strokeWidth={3} aria-hidden />
          <span className="sr-only">Search flavours</span>
          <input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try mango, floral, crisp" className="title w-full bg-transparent text-2xl outline-none placeholder:text-plum/55 sm:text-5xl [&::-webkit-search-cancel-button]:hidden" />
        </label>
        <p className="label mt-6" aria-live="polite">
          {query ? (results.length ? `${results.length} ${results.length === 1 ? "flavour" : "flavours"} found` : `Nothing matches "${query}". Try a fruit or a mood.`) : "All flavours"}
        </p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {results.map((p) => (
            <li key={p.slug}>
              <Link href={`/products/${p.slug}`} onClick={onClose} className="group flex h-32 items-center gap-4 overflow-hidden rounded-3xl pr-5" style={{ background: p.flavour.bg }}>
                <Image src={cutout(p).src} alt="" width={90} height={230} className="ml-5 w-[74px] translate-y-6 transition-transform duration-500 ease-pop group-hover:translate-y-3 group-hover:-rotate-6" />
                <span className="flex-1">
                  <span className="title block text-xl">{p.name}</span>
                  <span className="text-sm">{p.moods.join(", ")}</span>
                </span>
                <ArrowRight size={20} strokeWidth={3} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}

function AccountPanel({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState(false);
  return (
    <Sheet side="right" label="Account" onClose={onClose}>
      <div className="flex min-h-full flex-col p-6">
        <h2 className="title pr-14 text-3xl">Hello, you</h2>
        <p className="mt-2 text-plum/80">This is a preview of the account screen. Sign-in isn&apos;t connected yet.</p>
        <form
          className="mt-8 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setNote(true);
          }}
        >
          <label className="label flex flex-col gap-2">
            Email
            <input data-autofocus className="field" type="email" autoComplete="off" placeholder="you@example.com" />
          </label>
          <button type="submit" className="btn btn-grape">
            Continue
          </button>
          <p role="status" className="label min-h-6 text-grape">
            {note && "Accounts are coming soon. Nothing was sent."}
          </p>
        </form>
        <div className="relative mt-auto overflow-hidden rounded-3xl bg-mango p-6 pr-36">
          <p className="title text-2xl">Your cart is saved on this device</p>
          <Image src="/images/products/mango-passion-angle.webp" alt="" width={200} height={200} className="absolute -right-6 -bottom-8 w-44" />
        </div>
      </div>
    </Sheet>
  );
}

function MenuPanel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const open = useUI((s) => s.open);
  useDialog(ref, onClose);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      data-lenis-prevent
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-bubble outline-none"
      initial={{ clipPath: "circle(0px at calc(100% - 2.8rem) 2.8rem)" }}
      animate={{ clipPath: "circle(150vmax at calc(100% - 2.8rem) 2.8rem)" }}
      exit={{ clipPath: "circle(0px at calc(100% - 2.8rem) 2.8rem)" }}
      transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
    >
      <div className="flex h-[5.5rem] shrink-0 items-center justify-between pr-[1.4rem] pl-8">
        <Image src="/images/logo.webp" alt="YOLIPOP" width={760} height={250} sizes="120px" className="w-[112px]" />
        <button type="button" aria-label="Close menu" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-plum text-cream">
          <X size={20} strokeWidth={3} />
        </button>
      </div>
      <motion.ul className="relative z-10 flex flex-col px-8 pt-4" initial="off" animate="on" variants={{ on: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } } }}>
        {mainNav.map((item) => (
          <li key={item.href} className="overflow-hidden">
            <motion.div variants={{ off: { y: "110%" }, on: { y: 0 } }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
              <Link href={item.href} onClick={onClose} className="display block py-1.5 text-[min(15vw,5.5rem)]">
                {item.label}
              </Link>
            </motion.div>
          </li>
        ))}
      </motion.ul>
      <div className="relative mt-auto flex min-h-56 items-end gap-3 px-8 pt-6 pb-8">
        <Link href="/shop" onClick={onClose} className="btn btn-grape">
          Shop Now
        </Link>
        <button type="button" onClick={() => open("account")} className="btn btn-cream">
          Account
        </button>
        <Image src="/images/products/blueberry-lime-angle.webp" alt="" width={300} height={300} className="pointer-events-none absolute -right-16 -bottom-14 w-64 opacity-100 max-[430px]:-right-28" />
      </div>
    </motion.div>
  );
}
