"use client";

import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import type { Product } from "@/config/products";
import { formatPrice } from "@/lib/utils";
import { useUI } from "@/store/ui";
import { AddToCart } from "./AddToCart";

/** Hovering tips the can and rolls the fruit in behind it. */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const view = useUI((s) => s.view);
  const { flavour } = product;
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem]" style={{ background: flavour.bg }}>
        <Image src={product.images[0].src} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw" className="scale-125 object-cover opacity-0 transition-[opacity,scale] duration-700 ease-out-expo group-focus-within:scale-105 group-focus-within:opacity-100 group-hover:scale-105 group-hover:opacity-100" />
        <ViewTransition name={`can-${product.slug}`} share="can-morph" default="none">
          <Image src={product.images[1].src} alt={product.images[1].alt} width={528} height={1400} priority={priority} sizes="(min-width: 1024px) 16vw, 40vw" className="absolute inset-0 m-auto h-[84%] w-auto transition-[rotate,opacity,scale] duration-500 ease-out-expo group-focus-within:scale-90 group-focus-within:-rotate-6 group-focus-within:opacity-0 group-hover:scale-90 group-hover:-rotate-6 group-hover:opacity-0" />
        </ViewTransition>
        <Link href={`/products/${product.slug}`} className="absolute inset-0 rounded-[2.5rem]" aria-label={`View ${product.name}`} />
        <button type="button" onClick={() => view(product.slug)} aria-label={`Quick view: ${product.name}`} className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-cream transition duration-300 ease-pop hover:scale-110 hover:bg-plum hover:text-cream">
          <Eye size={20} strokeWidth={2.5} />
        </button>
      </div>
      <div className="flex flex-1 flex-col px-2 pt-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="title text-[1.7rem]">
            <Link href={`/products/${product.slug}`} className="hover:text-grape">
              {product.name}
            </Link>
          </h3>
          <p className="title pt-1 text-xl tabular-nums">{formatPrice(product.packs[0].price)}</p>
        </div>
        <p className="mt-1.5 text-plum/85">{product.tagline}</p>
        <p className="label mt-1">{product.moods.join(", ")}</p>
        <div className="mt-5 flex gap-2">
          <AddToCart slug={product.slug} name={product.name} className="btn-sm flex-1" />
          <Link href={`/products/${product.slug}`} className="btn btn-sm btn-line flex-1">
            View product
          </Link>
        </div>
      </div>
    </article>
  );
}
