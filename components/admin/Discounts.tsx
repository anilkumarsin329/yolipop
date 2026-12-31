"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import type { Discount } from "@/config/admin";
import { formatNumber } from "@/lib/admin/format";
import { formatPrice } from "@/lib/utils";
import { useAdmin, useToast } from "@/store/admin";
import { Card, Empty, PageHead, Segments, Toggle } from "./parts";

const worth = (d: Pick<Discount, "kind" | "value">) => (d.kind === "percent" ? `${d.value}% off` : `${formatPrice(d.value)} off`);

export function Discounts() {
  const { discounts, setDiscounts } = useAdmin();
  const show = useToast((s) => s.show);
  const [adding, setAdding] = useState(false);
  const add = (
    <button type="button" onClick={() => setAdding(true)} className="btn btn-sm btn-grape">
      <Plus size={18} strokeWidth={3} aria-hidden /> Add discount
    </button>
  );
  return (
    <>
      <PageHead title="Discounts">{discounts.length > 0 && add}</PageHead>
      <Card flush>
        {discounts.length === 0 ? (
          <Empty title="No discount codes" copy="Create one to share with customers.">
            {add}
          </Empty>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Minimum order</th>
                <th className="text-right">Times used</th>
                <th>Active</th>
                <th>
                  <span className="sr-only">Delete</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {discounts.map((d) => (
                <tr key={d.code}>
                  <td className="title text-xl tracking-normal">{d.code}</td>
                  <td className="max-md:order-3">{worth(d)}</td>
                  <td className="max-md:order-4 max-md:text-right">
                    {d.minimum ? (
                      <>
                        <span className="md:hidden">over </span>
                        {formatPrice(d.minimum)}
                      </>
                    ) : (
                      "No minimum"
                    )}
                  </td>
                  <td className="text-right tabular-nums max-md:order-5 max-md:text-left">
                    {formatNumber(d.uses)}
                    <span className="md:hidden"> uses</span>
                  </td>
                  <td className="max-md:order-2">
                    <Toggle hideLabel label={`${d.code} active`} checked={d.active} onChange={(active) => setDiscounts(discounts.map((x) => (x === d ? { ...x, active } : x)))} />
                  </td>
                  <td className="text-right max-md:order-6">
                    <button
                      type="button"
                      aria-label={`Delete ${d.code}`}
                      onClick={() => {
                        setDiscounts(discounts.filter((x) => x !== d));
                        show(`${d.code} deleted`, () => setDiscounts(discounts));
                      }}
                      className="inline-grid size-11 place-items-center rounded-full transition-colors hover:bg-bubble"
                    >
                      <Trash2 size={18} strokeWidth={2.4} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <AnimatePresence>
        {adding && (
          <Sheet key="add" side="right" label="Add discount" onClose={() => setAdding(false)}>
            <AddDiscount onDone={() => setAdding(false)} />
          </Sheet>
        )}
      </AnimatePresence>
    </>
  );
}

function AddDiscount({ onDone }: { onDone: () => void }) {
  const { discounts, setDiscounts } = useAdmin();
  const show = useToast((s) => s.show);
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<Discount["kind"]>("percent");
  const [value, setValue] = useState("");
  const [minimum, setMinimum] = useState("0");
  const [errors, setErrors] = useState<{ code?: string; value?: string; minimum?: string }>({});
  return (
    <form
      noValidate
      className="flex min-h-full flex-col gap-5 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const found: typeof errors = {};
        const amount = Number(value);
        if (!/^[A-Z0-9]{3,16}$/.test(code)) found.code = "Use 3 to 16 letters or numbers, no spaces";
        else if (discounts.some((d) => d.code === code)) found.code = "This code already exists";
        if (!Number.isInteger(amount) || amount < 1 || (kind === "percent" && amount > 90)) found.value = kind === "percent" ? "Enter a number from 1 to 90" : "Enter an amount in rupees";
        if (!/^\d{1,6}$/.test(minimum.trim())) found.minimum = "Enter an amount, or 0 for none";
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
        setDiscounts([{ code, kind, value: amount, minimum: Number(minimum), uses: 0, active: true }, ...discounts]);
        show(`${code} is active`);
        onDone();
      }}
    >
      <h2 className="title pr-14 text-3xl">Add discount</h2>
      <Field label="Code" name="code" autoCapitalize="characters" autoComplete="off" value={code} error={errors.code} onChange={(e: { target: { value: string } }) => setCode(e.target.value.toUpperCase())} />
      <Segments
        label="Discount type"
        value={kind}
        onChange={setKind}
        options={[
          { value: "percent", label: "Percent off" },
          { value: "amount", label: "Rupees off" },
        ]}
      />
      <Field label={kind === "percent" ? "Percent (%)" : "Amount (₹)"} name="value" inputMode="numeric" value={value} error={errors.value} onChange={(e: { target: { value: string } }) => setValue(e.target.value)} />
      <Field label="Minimum order (₹)" name="minimum" inputMode="numeric" value={minimum} error={errors.minimum} onChange={(e: { target: { value: string } }) => setMinimum(e.target.value)} />
      <button className="btn btn-grape mt-auto w-full">Add discount</button>
    </form>
  );
}
