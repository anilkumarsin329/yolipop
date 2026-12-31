"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import type { AdminProduct } from "@/config/admin";
import { cn } from "@/lib/utils";
import { useAdmin, useToast } from "@/store/admin";

const colors = [
  ["Pink", "#FF75B7"],
  ["Mango", "#FFC533"],
  ["Lilac", "#A783F5"],
  ["Lime", "#7ED957"],
] as const;

const whole = (v: string) => (/^\d{1,6}$/.test(v.trim()) ? Number(v) : NaN);

/** Shrinks an upload so it fits in the browser's small storage. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.82);
}

export function ProductSheet({ product, onClose }: { product: AdminProduct; onClose: () => void }) {
  const { products, saveProduct, setProducts } = useAdmin();
  const show = useToast((s) => s.show);
  const form = useRef<HTMLFormElement>(null);
  const isNew = !product.slug;
  const [v, setV] = useState({ name: product.name, tagline: product.tagline, description: product.description, single: String(product.prices.single), six: String(product.prices.six), twelve: String(product.prices.twelve), stock: String(product.stock) });
  const [image, setImage] = useState(product.image);
  const [color, setColor] = useState(product.color);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v | "image", string>>>({});

  const bind = (name: keyof typeof v) => ({
    name,
    value: v[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [name]: e.target.value }));
      setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  const submit = () => {
    const found: typeof errors = {};
    const slug =
      product.slug ||
      v.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    if (!slug) found.name = "Enter a product name";
    else if (!v.name.trim()) found.name = "Enter a product name";
    else if (products.some((p) => p.slug !== product.slug && (p.slug === slug || p.name.toLowerCase() === v.name.trim().toLowerCase()))) found.name = "Another product already has this name";
    for (const k of ["single", "six", "twelve"] as const) if (!(whole(v[k]) > 0)) found[k] = "Enter a price";
    if (Number.isNaN(whole(v.stock))) found.stock = "Enter a whole number";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    saveProduct({ ...product, slug, name: v.name.trim(), tagline: v.tagline.trim(), description: v.description.trim(), prices: { single: whole(v.single), six: whole(v.six), twelve: whole(v.twelve) }, stock: whole(v.stock), image, color });
    show(isNew ? `${v.name.trim()} added. It's hidden until you make it visible.` : `${v.name.trim()} saved`);
    onClose();
  };

  return (
    <Sheet side="right" label={isNew ? "Add product" : `Edit ${product.name}`} onClose={onClose} className="sm:!w-[34rem]">
      <form
        ref={form}
        noValidate
        className="flex min-h-full flex-col p-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <h2 className="title pr-14 text-3xl">{isNew ? "Add product" : "Edit product"}</h2>
        <div className="mt-6 flex items-center gap-5">
          <div className="relative size-28 shrink-0 overflow-hidden rounded-3xl" style={{ background: color }}>
            {image && <Image src={image} alt="" fill sizes="112px" className="object-contain p-2" />}
          </div>
          <div>
            <label className="label inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lilac-tint px-5 transition-colors hover:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grape">
              <ImagePlus size={18} strokeWidth={2.4} aria-hidden /> {image ? "Change image" : "Choose image"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    setImage(await shrink(file));
                    setErrors((x) => ({ ...x, image: undefined }));
                  } catch {
                    setErrors((x) => ({ ...x, image: "That file couldn't be opened. Use a PNG, JPG or WebP." }));
                  }
                }}
              />
            </label>
            {errors.image && <p className="label mt-2 text-[#b0123f]">{errors.image}</p>}
            <fieldset className="mt-3 flex gap-2">
              <legend className="sr-only">Background colour</legend>
              {colors.map(([name, hex]) => (
                <label key={hex} className={cn("grid size-11 cursor-pointer place-items-center rounded-full has-checked:shadow-[inset_0_0_0_3px_var(--color-plum)] has-focus-visible:outline-3 has-focus-visible:outline-grape")}>
                  <input type="radio" name="color" checked={color === hex} onChange={() => setColor(hex)} className="sr-only" />
                  <span className="sr-only">{name}</span>
                  <span className="size-7 rounded-full" style={{ background: hex }} />
                </label>
              ))}
            </fieldset>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-6 gap-4">
          <Field label="Name" className="col-span-6" {...bind("name")} />
          <Field label="Tagline" className="col-span-6" {...bind("tagline")} />
          <Field multiline label="Description" className="col-span-6 [&_textarea]:h-32" {...bind("description")} />
          <Field label="Single (₹)" inputMode="numeric" className="col-span-2" {...bind("single")} />
          <Field label="Pack of 6 (₹)" inputMode="numeric" className="col-span-2" {...bind("six")} />
          <Field label="Pack of 12 (₹)" inputMode="numeric" className="col-span-2" {...bind("twelve")} />
          <Field label="Cans in stock" inputMode="numeric" className="col-span-3" {...bind("stock")} />
        </div>
        <div className="sticky bottom-0 -mx-6 mt-auto -mb-6 flex gap-2 bg-cream px-6 pt-5 pb-6">
          <button className="btn btn-grape flex-1">{isNew ? "Add product" : "Save changes"}</button>
          {product.added && !isNew && (
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                setProducts(products.filter((p) => p.slug !== product.slug));
                show(`${product.name} deleted`, () => setProducts(products));
                onClose();
              }}
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </Sheet>
  );
}
