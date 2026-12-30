"use client";

import { ViewTransition, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Box } from "lucide-react";
import { nutritionNotice } from "@/config/content";
import { getProduct } from "@/config/products";
import { useStageMode } from "@/hooks/useStageMode";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { Quantity } from "@/components/ui/Quantity";
import { AddToCart } from "./AddToCart";
import { CanSpinner } from "./CanSpinner";
import { PackPicker } from "./PackPicker";

export function ProductDetail({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const { flavour } = product;
  const router = useRouter();
  const add = useCartStore((s) => s.add);
  const can3D = useStageMode();
  const [shot, setShot] = useState(1);
  const [packId, setPack] = useState("single");
  const [quantity, setQuantity] = useState(1);
  const pack = product.packs.find((p) => p.id === packId)!;
  const spin = shot === product.images.length;
  const image = product.images[shot];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-square overflow-hidden rounded-[2.5rem] md:rounded-[3rem] lg:aspect-auto lg:h-[min(44rem,calc(100svh-13rem))]" style={{ background: flavour.bg }}>
          <MotionConfig reducedMotion="user">
            <AnimatePresence initial={false} mode="popLayout">
              {spin ? (
                <motion.div key="spin" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <CanSpinner flavour={flavour.key} />
                </motion.div>
              ) : (
                <motion.div key={image.src} className="absolute inset-0" initial={{ opacity: 0, scale: 1.12, rotate: 3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.94, rotate: -3 }} transition={{ type: "spring", stiffness: 200, damping: 26 }}>
                  {shot === 1 ? (
                    <ViewTransition name={`can-${product.slug}`} share="can-morph" default="none">
                      <Image src={image.src} alt={image.alt} width={528} height={1400} priority sizes="(min-width: 1024px) 24vw, 45vw" className="absolute inset-0 m-auto h-[90%] w-auto" />
                    </ViewTransition>
                  ) : (
                    <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 55vw, 92vw" className={image.kind === "cutout" ? "object-contain p-[3%]" : "object-cover"} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </MotionConfig>
        </div>
        <div role="group" aria-label="Product images" className="mt-3 grid grid-cols-5 gap-2.5">
          {product.images.map((im, i) => (
            <button key={im.src} type="button" aria-label={`Show image: ${im.alt}`} aria-pressed={i === shot} onClick={() => setShot(i)} className={cn("relative aspect-square overflow-hidden rounded-2xl transition-shadow", i === shot && "shadow-[0_0_0_3px_var(--color-cream),0_0_0_6px_var(--color-plum)]")} style={{ background: flavour.bg }}>
              <Image src={im.src} alt="" fill sizes="120px" className={im.kind === "cutout" ? "object-contain p-1.5" : "object-cover"} />
            </button>
          ))}
          {can3D && (
            <button type="button" aria-pressed={spin} onClick={() => setShot(product.images.length)} className={cn("label grid aspect-square place-content-center justify-items-center gap-1 rounded-2xl bg-plum text-cream transition-shadow", spin && "shadow-[0_0_0_3px_var(--color-cream),0_0_0_6px_var(--color-plum)]")}>
              <Box size={22} strokeWidth={2.4} aria-hidden /> 3D
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-7 lg:pt-4">
        <div>
          <h1 className="display text-[clamp(3rem,6.2vw,6.25rem)] text-grape">
            <span className="block">{flavour.lines[0]}</span> <span className="block">{flavour.lines[1]}</span>
          </h1>
          <p className="title mt-5 text-2xl">{product.tagline}</p>
          <p className="mt-3 max-w-[56ch] text-lg">{product.description}</p>
        </div>
        <PackPicker product={product} value={packId} onChange={setPack} name="pack" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Quantity value={quantity} onChange={setQuantity} label={product.name} />
          <p className="text-right">
            <span aria-live="polite" className="title block text-5xl tabular-nums">
              {formatPrice(pack.price * quantity)}
            </span>
            <span className="text-sm">Demo price{pack.cans > 1 && `, ${formatPrice(Math.round(pack.price / pack.cans))} per can`}</span>
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <AddToCart slug={slug} name={product.name} packId={packId} quantity={quantity} className="w-full" />
          <button
            type="button"
            className="btn btn-plum w-full"
            onClick={() => {
              add(slug, packId, quantity);
              router.push("/checkout");
            }}
          >
            Buy now
          </button>
        </div>
        <div className="border-t-2 border-plum/12">
          <Detail title="What it tastes like" open>
            <dl className="grid gap-4 sm:grid-cols-2">
              {flavour.notes.map((n) => (
                <div key={n.name}>
                  <dt className="label">{n.name}</dt>
                  <dd>{n.copy}</dd>
                </div>
              ))}
            </dl>
          </Detail>
          <Detail title="Ingredients and nutrition">
            <p>{nutritionNotice}</p>
          </Detail>
          <Detail title="Specifications">
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
              {[
                ["Style", "Prebiotic sparkling soda"],
                ["Format", "Aluminium can"],
                ["Sold as", product.packs.map((p) => p.label.toLowerCase()).join(", ")],
                ["Best served", "Ice cold"],
              ].map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="label pt-0.5">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Detail>
        </div>
      </div>
    </div>
  );
}

function Detail({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b-2 border-plum/12">
      <summary className="title flex cursor-pointer list-none items-center justify-between py-5 text-xl [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="relative size-4 before:absolute before:inset-x-0 before:top-1/2 before:h-[3px] before:-translate-y-1/2 before:rounded-full before:bg-plum after:absolute after:inset-y-0 after:left-1/2 after:w-[3px] after:-translate-x-1/2 after:rounded-full after:bg-plum after:transition-transform group-open:after:scale-y-0" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}
