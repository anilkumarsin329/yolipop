"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Sheet } from "@/components/ui/Sheet";
import { formatDate } from "@/lib/admin/format";
import { totals, type Order } from "@/lib/admin/orders";
import { formatPrice } from "@/lib/utils";
import { useOrders } from "@/store/admin";
import { Card, Empty, PageHead, Pager, SearchBox, Segments, StatusBadge } from "./parts";

const PER_PAGE = 12;
type Sort = "spent" | "orders" | "recent";

export function Customers() {
  const { orders } = useOrders();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("spent");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);

  const people = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const o of orders) map.set(o.customer.id, [...(map.get(o.customer.id) ?? []), o]);
    return [...map.values()].map((list) => {
      const t = totals(list);
      return { ...list[0].customer, list, orders: t.orders, spent: t.revenue, recent: list[0].placed };
    });
  }, [orders]);

  const q = query.trim().toLowerCase();
  const list = people.filter((p) => `${p.name} ${p.email} ${p.city}`.toLowerCase().includes(q)).sort((a, b) => b[sort] - a[sort]);
  const pages = Math.ceil(list.length / PER_PAGE);
  const at = Math.min(page, Math.max(0, pages - 1));
  const person = people.find((p) => p.id === open);

  return (
    <>
      <PageHead title="Customers" />
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segments
          label="Sort customers"
          value={sort}
          onChange={setSort}
          options={[
            { value: "spent", label: "Top spenders" },
            { value: "orders", label: "Most orders" },
            { value: "recent", label: "Most recent" },
          ]}
        />
        <SearchBox
          label="Search customers"
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(0);
          }}
        />
      </div>
      <Card flush>
        {list.length === 0 ? (
          <Empty title="No one by that name" copy="Search by name, email or city." />
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>City</th>
                <th className="text-right">Orders</th>
                <th>Last order</th>
                <th className="text-right">Spent</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(at * PER_PAGE, (at + 1) * PER_PAGE).map((p) => (
                <tr key={p.id} className="hover:bg-[#faf7fd]">
                  <td className="min-w-0">
                    <button type="button" onClick={() => setOpen(p.id)} className="label after:absolute after:inset-0">
                      {p.name}
                    </button>
                    <span className="block truncate text-sm">{p.email}</span>
                  </td>
                  <td className="max-md:order-3 max-md:text-sm">{p.city}</td>
                  <td className="text-right tabular-nums max-md:order-4 max-md:text-sm">
                    {p.orders}
                    <span className="md:hidden">{p.orders === 1 ? " order" : " orders"}</span>
                  </td>
                  <td className="whitespace-nowrap max-md:hidden">{formatDate(p.recent)}</td>
                  <td className="label text-right tabular-nums max-md:order-2">{formatPrice(p.spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pager page={at} pages={pages} onChange={setPage} />
      </Card>
      <AnimatePresence>
        {person && (
          <Sheet key="person" side="right" label={person.name} onClose={() => setOpen(null)}>
            <div className="p-6">
              <h2 className="title pr-14 text-3xl">{person.name}</h2>
              <p className="mt-2">{person.email}</p>
              <p>{person.city}</p>
              <dl className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-3xl bg-mango p-5">
                  <dt className="label">Spent</dt>
                  <dd className="title mt-1 text-3xl">{formatPrice(person.spent)}</dd>
                </div>
                <div className="rounded-3xl bg-lilac p-5">
                  <dt className="label">Orders</dt>
                  <dd className="title mt-1 text-3xl">{person.orders}</dd>
                </div>
              </dl>
              <h3 className="label mt-8">{person.list.length > 10 ? "Last 10 orders" : "Orders"}</h3>
              <ul className="mt-2 divide-y divide-plum/12">
                {person.list.slice(0, 10).map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                    <span>
                      <span className="label block">{o.id}</span>
                      <span className="text-sm">{formatDate(o.placed)}</span>
                    </span>
                    <StatusBadge status={o.status} />
                    <span className="w-16 text-right tabular-nums">{formatPrice(o.total)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Sheet>
        )}
      </AnimatePresence>
    </>
  );
}
