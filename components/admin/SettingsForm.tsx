"use client";

import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { isEmail } from "@/lib/forms";
import { useAdmin, useToast } from "@/store/admin";
import { Card, PageHead, Toggle } from "./parts";

export function SettingsForm() {
  const { settings, setSettings, reset } = useAdmin();
  const show = useToast((s) => s.show);
  const toForm = (s: typeof settings) => ({ storeName: s.storeName, email: s.email, deliveryFee: String(s.deliveryFee), freeOver: String(s.freeOver), lowStock: String(s.lowStock) });
  const [v, setV] = useState(() => toForm(settings));
  const [errors, setErrors] = useState<Partial<typeof v>>({});
  const [asking, setAsking] = useState(false);

  const bind = (name: keyof typeof v) => ({
    name,
    value: v[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [name]: e.target.value }));
      setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  return (
    <>
      <PageHead title="Settings" />
      <div className="grid items-start gap-4 xl:grid-cols-[1.4fr_1fr] xl:gap-5">
        <Card title="Store details">
          <form
            noValidate
            className="grid gap-5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const found: Partial<typeof v> = {};
              if (!v.storeName.trim()) found.storeName = "Enter the store name";
              if (!isEmail(v.email)) found.email = "Enter a valid email address";
              for (const k of ["deliveryFee", "freeOver", "lowStock"] as const) if (!/^\d{1,6}$/.test(v[k].trim())) found[k] = "Enter a whole number";
              setErrors(found);
              const first = Object.keys(found)[0];
              if (first) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
              setSettings({ ...settings, storeName: v.storeName.trim(), email: v.email.trim(), deliveryFee: Number(v.deliveryFee), freeOver: Number(v.freeOver), lowStock: Number(v.lowStock) });
              show("Settings saved");
            }}
          >
            <Field label="Store name" {...bind("storeName")} />
            <Field label="Contact email" type="email" {...bind("email")} />
            <Field label="Delivery fee (₹)" inputMode="numeric" {...bind("deliveryFee")} />
            <Field label="Free delivery over (₹)" inputMode="numeric" {...bind("freeOver")} />
            <Field label="Warn when stock drops below (cans)" inputMode="numeric" className="sm:col-span-2" {...bind("lowStock")} />
            <button className="btn btn-grape justify-self-start">Save settings</button>
          </form>
        </Card>
        <div className="grid gap-4 xl:gap-5">
          <Card title="Notifications">
            <div className="flex flex-col gap-4">
              <Toggle label="New orders" hint="Email me when an order comes in" checked={settings.notifyOrders} onChange={(notifyOrders) => setSettings({ ...settings, notifyOrders })} />
              <Toggle label="Low stock" hint="Email me when a flavour is running low" checked={settings.notifyStock} onChange={(notifyStock) => setSettings({ ...settings, notifyStock })} />
            </div>
            <p className="mt-4 text-sm">No emails are sent from this demo.</p>
          </Card>
          <Card title="Demo data">
            <p>Put orders, products, discounts, reviews and settings back to how they started.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {asking ? (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-plum"
                    onClick={() => {
                      reset();
                      setV(toForm(useAdmin.getState().settings));
                      setErrors({});
                      setAsking(false);
                      show("Demo data reset");
                    }}
                  >
                    Yes, reset everything
                  </button>
                  <button type="button" className="btn btn-sm btn-line" onClick={() => setAsking(false)}>
                    Keep my changes
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-sm btn-line" onClick={() => setAsking(true)}>
                  Reset demo data
                </button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
