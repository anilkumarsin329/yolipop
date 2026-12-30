"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Quantity } from "@/components/ui/Quantity";
import { cutout, type Product } from "@/config/products";
import { formatPrice } from "@/lib/utils";
import { AddToCart } from "./AddToCart";
import { PackPicker } from "./PackPicker";

export function QuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const [packId, setPack] = useState("single");
  const [quantity, setQuantity] = useState(1);
  const pack = product.packs.find((p) => p.id === packId)!;
  return (
    <div className="grid md:grid-cols-[0.8fr_1fr]">
      <div className="relative grid h-60 place-items-center overflow-hidden md:h-auto" style={{ background: product.flavour.bg }}>
        <Image src={cutout(product).src} alt={cutout(product).alt} width={528} height={1400} sizes="300px" className="h-[118%] w-auto -rotate-6 md:h-[88%] md:max-h-[30rem]" />
      </div>
      <div className="flex flex-col gap-5 p-6 md:p-9">
        <div className="pr-12">
          <h2 className="title text-4xl">{product.name}</h2>
          <p className="mt-2 text-plum/85">{product.description}</p>
        </div>
        <PackPicker product={product} value={packId} onChange={setPack} name="quick-pack" />
        <div className="flex items-center justify-between">
          <Quantity value={quantity} onChange={setQuantity} label={product.name} />
          <p className="title text-3xl tabular-nums">{formatPrice(pack.price * quantity)}</p>
        </div>
        <AddToCart slug={product.slug} name={product.name} packId={packId} quantity={quantity} className="w-full" />
        <Link href={`/products/${product.slug}`} onClick={onClose} className="label inline-flex items-center gap-2 self-start py-1 underline decoration-2 underline-offset-4 hover:text-grape">
          Full details <ArrowRight size={16} strokeWidth={3} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
