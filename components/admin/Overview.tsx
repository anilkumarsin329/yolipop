"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { products as range } from "@/config/products";
import { compactMoney, formatDate, formatNumber, formatTime } from "@/lib/admin/format";
import { DAY, startOfDay, totals, type Order } from "@/lib/admin/orders";
import { cn, formatPrice } from "@/lib/utils";
import { useAdmin, useOrders } from "@/store/admin";
import { OrderSheet } from "./OrderSheet";
import { Card, PageHead, Segments, StatusBadge } from "./parts";
import { SalesChart } from "./SalesChart";

/** Chart steps of the flavour colours, dark enough to read on white. */
const chartColor: Record<string, string> = { "strawberry-hibiscus": "#e0338b", "mango-passion": "#c98500", "blueberry-lime": "#7025cb" };

const more = (href: string, text: string) => (
  <Link href={href} className="label flex min-h-9 shrink-0 items-center gap-1.5 hover:text-grape">
    {text} <ArrowRight size={16} strokeWidth={2.8} aria-hidden />
  </Link>
);

export function Overview() {
  const { orders, now } = useOrders();
  const { products, settings } = useAdmin();
  const [days, setDays] = useState(30);
  const [table, setTable] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const { current, previous, points, flavours, period } = useMemo(() => {
    const from = startOfDay(now, days - 1);
    const inRange = orders.filter((o) => o.placed >= from);
    // Compare with the same stretch of time immediately before, up to the same hour.
    const before = orders.filter((o) => o.placed >= startOfDay(now, days * 2 - 1) && o.placed <= now - days * DAY);
    const byDay = new Map<number, Order[]>();
    for (const o of inRange) {
      const d = startOfDay(o.placed);
      byDay.set(d, [...(byDay.get(d) ?? []), o]);
    }
    const cans = new Map<string, number>();
    for (const o of inRange) if (o.status !== "cancelled") for (const l of o.lines) cans.set(l.slug, (cans.get(l.slug) ?? 0) + l.cans * l.quantity);
    return {
      period: inRange,
      current: totals(inRange),
      previous: totals(before),
      points: Array.from({ length: days }, (_, i) => {
        const day = startOfDay(now, days - 1 - i);
        const t = totals(byDay.get(day) ?? []);
        return { day, revenue: t.revenue, orders: t.orders };
      }),
      flavours: range.map((p) => ({ slug: p.slug, name: p.name, cans: cans.get(p.slug) ?? 0 })).sort((a, b) => b.cans - a.cans),
    };
  }, [orders, now, days]);

  const waiting = orders.filter((o) => o.status === "new");
  const low = products.filter((p) => p.stock < settings.lowStock);
  const most = Math.max(1, ...flavours.map((f) => f.cans));

  const stats = [
    { label: "Orders", value: formatNumber(current.orders), now: current.orders, then: previous.orders },
    { label: "Average order", value: formatPrice(Math.round(current.average)), now: current.average, then: previous.average },
    { label: "Cans sold", value: formatNumber(current.cans), now: current.cans, then: previous.cans },
  ];

  return (
    <>
      <PageHead title="Overview">
        <Segments label="Date range" value={days} onChange={setDays} options={[7, 30, 90].map((d) => ({ value: d, label: `${d} days` }))} />
      </PageHead>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <section className="rounded-[1.75rem] bg-white p-5 md:p-6 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="label">Revenue, last {days} days</h2>
              <p className="title mt-2 text-5xl md:text-6xl">{formatPrice(current.revenue)}</p>
              <Delta now={current.revenue} then={previous.revenue} days={days} />
            </div>
            <button type="button" aria-pressed={table} onClick={() => setTable(!table)} className="label min-h-10 rounded-full bg-lilac-tint px-4 transition-colors hover:bg-lilac">
              {table ? "Show chart" : "Show table"}
            </button>
          </div>
          {table ? (
            <div className="max-h-[260px] overflow-y-auto" tabIndex={0} aria-label="Revenue by day">
              <table className="w-full text-left tabular-nums">
                <thead className="label sticky top-0 bg-white">
                  <tr>
                    <th className="pb-2">Day</th>
                    <th className="pb-2 text-right">Orders</th>
                    <th className="pb-2 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {[...points].reverse().map((p) => (
                    <tr key={p.day} className="border-t border-plum/10">
                      <td className="py-2">{formatDate(p.day)}</td>
                      <td className="py-2 text-right">{p.orders}</td>
                      <td className="py-2 text-right">{formatPrice(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <SalesChart points={points} />
          )}
        </section>

        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 lg:gap-5">
          {stats.map((s) => (
            <section key={s.label} className="flex flex-col justify-center rounded-[1.75rem] bg-white p-5 md:px-6">
              <h2 className="label">{s.label}</h2>
              <p className="title mt-2 text-4xl">{s.value}</p>
              <Delta now={s.now} then={s.then} days={days} />
            </section>
          ))}
        </div>

        <Card title={`Cans sold by flavour, last ${days} days`} className="lg:col-span-7">
          <ul className="flex flex-col gap-5">
            {flavours.map((f) => (
              <li key={f.slug} title={`${f.name}: ${formatNumber(f.cans)} cans, ${Math.round((f.cans / Math.max(1, current.cans)) * 100)}% of the total`} className="group">
                <div className="mb-1.5 flex justify-between gap-4">
                  <span className="label">{f.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="h-5 rounded-r transition-[width,filter] duration-500 ease-out-expo group-hover:brightness-115" style={{ width: `calc((100% - 4rem) * ${f.cans / most})`, background: chartColor[f.slug] }} />
                  <span className="label tabular-nums">{formatNumber(f.cans)}</span>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Needs attention" className="lg:col-span-5">
          <ul className="flex flex-col gap-2">
            <li>
              <Link href="/admin/orders" className="flex min-h-14 items-center justify-between gap-4 rounded-2xl bg-mango-tint px-4 py-3 transition-colors hover:bg-mango">
                <span className="label">{waiting.length === 0 ? "No orders waiting to be packed" : `${waiting.length} ${waiting.length === 1 ? "order" : "orders"} to pack`}</span>
                <span className="label tabular-nums">{waiting.length > 0 && compactMoney(waiting.reduce((n, o) => n + o.total, 0))}</span>
              </Link>
            </li>
            {low.map((p) => (
              <li key={p.slug}>
                <Link href="/admin/products" className="flex min-h-14 items-center justify-between gap-4 rounded-2xl bg-bubble-tint px-4 py-3 transition-colors hover:bg-bubble">
                  <span className="label">{p.name} is running low</span>
                  <span className="label shrink-0 tabular-nums">{formatNumber(p.stock)} cans</span>
                </Link>
              </li>
            ))}
            {low.length === 0 && <li className="rounded-2xl bg-lime-tint px-4 py-4">Every flavour is well stocked.</li>}
          </ul>
        </Card>

        <Card title="Latest orders" action={more("/admin/orders", "All orders")} flush className="lg:col-span-12">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Placed</th>
                <th>Status</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {period.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-[#faf7fd]">
                  <td>
                    <button type="button" onClick={() => setOpen(o.id)} className="label after:absolute after:inset-0">
                      {o.id}
                    </button>
                  </td>
                  <td className="max-md:order-3">{o.customer.name}</td>
                  <td className="max-md:hidden">
                    {formatDate(o.placed)}, {formatTime(o.placed)}
                  </td>
                  <td className="max-md:order-2 max-md:text-right">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="label text-right tabular-nums max-md:order-4">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      <OrderSheet order={orders.find((o) => o.id === open) ?? null} onClose={() => setOpen(null)} />
    </>
  );
}

function Delta({ now, then, days }: { now: number; then: number; days: number }) {
  if (!then) return null;
  const change = Math.round((now / then - 1) * 100);
  const Icon = change < 0 ? TrendingDown : TrendingUp;
  return (
    <p className="mt-2 flex items-center gap-1.5 text-sm">
      {change !== 0 && <Icon size={17} strokeWidth={2.6} aria-hidden className={cn(change < 0 ? "text-[#b0123f]" : "text-[#2f7d12]")} />}
      <span>
        <strong className="font-bold">{change === 0 ? "No change" : `${change > 0 ? "+" : "−"}${Math.abs(change)}%`}</strong> vs previous {days} days
      </span>
    </p>
  );
}
