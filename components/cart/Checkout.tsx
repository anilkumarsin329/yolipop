"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { deliveryFor, cutout } from "@/config/products";
import { isEmail, isPhone, isPin } from "@/lib/forms";
import { formatPrice } from "@/lib/utils";
import { useCart, useCartStore } from "@/store/cart";
import { Field } from "@/components/ui/Field";
import { Bubbles } from "@/components/ui/Bubbles";
import { EmptyCart } from "./EmptyCart";
import { Summary } from "./Summary";

const empty = { name: "", email: "", phone: "", address: "", city: "", state: "", pin: "" };
type Values = typeof empty;

function validate(v: Values) {
  const e: Partial<Values> = {};
  if (!v.name.trim()) e.name = "Enter your name";
  if (!isEmail(v.email)) e.email = "Enter a valid email address";
  if (!isPhone(v.phone)) e.phone = "Enter a valid phone number";
  if (!v.address.trim()) e.address = "Enter your address";
  if (!v.city.trim()) e.city = "Enter your city";
  if (!v.state.trim()) e.state = "Enter your state";
  if (!isPin(v.pin)) e.pin = "Enter a 6-digit PIN code";
  return e;
}

export function Checkout() {
  const { hydrated, items, subtotal } = useCart();
  const clear = useCartStore((s) => s.clear);
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [placed, setPlaced] = useState<{ name: string; total: number } | null>(null);

  if (placed) {
    return (
      <div role="status" className="relative mt-10 overflow-hidden rounded-[2.5rem] bg-mango px-6 py-14 md:p-20">
        <Bubbles count={14} />
        <p className="display display-md relative">Pop! All done, {placed.name}.</p>
        <p className="relative mt-5 max-w-lg text-lg md:text-xl">
          This was a demo checkout for {formatPrice(placed.total)}. No order was placed, no payment was taken and your details were not saved or sent.
        </p>
        <Link href="/shop" className="btn btn-grape relative mt-8">
          Back to the shop
        </Link>
      </div>
    );
  }
  if (!hydrated) return <div className="min-h-96" aria-busy="true" />;
  if (!items.length) return <EmptyCart />;

  const bind = (name: keyof Values) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  return (
    <form
      ref={form}
      noValidate
      className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16"
      onSubmit={(e) => {
        e.preventDefault();
        const found = validate(values);
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) return form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
        setPlaced({ name: values.name.trim().split(/\s+/)[0], total: subtotal + deliveryFor(subtotal) });
        clear();
        window.scrollTo({ top: 0 });
      }}
    >
      <div className="flex flex-col gap-12">
        <p className="rounded-3xl bg-mango p-5">
          <strong className="label">Demo checkout.</strong> Nothing you type here is sent or saved, and no payment is taken.
        </p>
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="title mb-5 text-2xl">Your details</legend>
          <Field label="Full name" autoComplete="name" className="sm:col-span-2" {...bind("name")} />
          <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
          <Field label="Phone" type="tel" autoComplete="tel" {...bind("phone")} />
        </fieldset>
        <fieldset className="grid gap-5 sm:grid-cols-6">
          <legend className="title mb-5 text-2xl">Delivery address</legend>
          <Field label="Address" autoComplete="street-address" className="sm:col-span-6" {...bind("address")} />
          <Field label="City" autoComplete="address-level2" className="sm:col-span-2" {...bind("city")} />
          <Field label="State" autoComplete="address-level1" className="sm:col-span-2" {...bind("state")} />
          <Field label="PIN code" inputMode="numeric" autoComplete="postal-code" className="sm:col-span-2" {...bind("pin")} />
        </fieldset>
        <div>
          <h2 className="title mb-3 text-2xl">Payment</h2>
          <p>Payment options will appear here once a provider is connected.</p>
        </div>
      </div>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Summary subtotal={subtotal}>
          <ul className="mt-5 flex flex-col gap-3">
            {items.map((i) => (
              <li key={`${i.product.slug}-${i.pack.id}`} className="flex items-center gap-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl" style={{ background: i.product.flavour.bg }}>
                  <Image src={cutout(i.product).src} alt="" fill sizes="56px" className="object-contain p-1" />
                </span>
                <span className="flex-1 leading-tight">
                  <span className="label block">{i.product.name}</span>
                  <span className="text-sm">
                    {i.pack.label} x {i.quantity}
                  </span>
                </span>
                <span className="tabular-nums">{formatPrice(i.total)}</span>
              </li>
            ))}
          </ul>
        </Summary>
        <button className="btn btn-grape mt-4 w-full">Place demo order</button>
      </div>
    </form>
  );
}
