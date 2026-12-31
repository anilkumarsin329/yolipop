"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { downloadCsv, formatDate, formatTime } from "@/lib/admin/format";
import { statuses, type OrderStatus } from "@/lib/admin/orders";
import { formatPrice } from "@/lib/utils";
import { useOrders, useToast } from "@/store/admin";
import { OrderSheet } from "./OrderSheet";
import { Card, Empty, PageHead, Pager, SearchBox, Segments, StatusBadge, statusLabel } from "./parts";

const PER_PAGE = 12;

export function Orders() {
  const { orders } = useOrders();
  const show = useToast((s) => s.show);
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const found = q ? orders.filter((o) => `${o.id} ${o.customer.name} ${o.customer.email} ${o.customer.city}`.toLowerCase().includes(q)) : orders;
  const list = status === "all" ? found : found.filter((o) => o.status === status);
  const pages = Math.ceil(list.length / PER_PAGE);
  const at = Math.min(page, Math.max(0, pages - 1));

  return (
    <>
      <PageHead title="Orders">
        <button
          type="button"
          disabled={!list.length}
          className="btn btn-sm btn-plum"
          onClick={() => {
            downloadCsv("yolipop-demo-orders.csv", [
              ["Order", "Placed", "Customer", "Email", "City", "Items", "Payment", "Status", "Total (INR)"],
              ...list.map((o) => [o.id, `${formatDate(o.placed)} ${formatTime(o.placed)}`, o.customer.name, o.customer.email, o.customer.city, o.lines.map((l) => `${l.name} ${l.packLabel} x ${l.quantity}`).join("; "), o.payment, statusLabel(o.status), o.total]),
            ]);
            show(`${list.length} orders exported`);
          }}
        >
          <Download size={17} strokeWidth={2.6} aria-hidden /> Export CSV
        </button>
      </PageHead>
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Segments
          label="Filter by status"
          value={status}
          onChange={(s) => {
            setStatus(s);
            setPage(0);
          }}
          options={[{ value: "all" as const, label: "All", count: found.length }, ...statuses.map((s) => ({ value: s, label: statusLabel(s), count: found.filter((o) => o.status === s).length }))]}
        />
        <SearchBox
          label="Search orders"
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(0);
          }}
        />
      </div>
      <Card flush>
        {list.length === 0 ? (
          <Empty title="No orders here" copy="Try another status, or search by order number, name or city." />
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Placed</th>
                <th>Status</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(at * PER_PAGE, (at + 1) * PER_PAGE).map((o) => (
                <tr key={o.id} className="hover:bg-[#faf7fd]">
                  <td>
                    <button type="button" onClick={() => setOpen(o.id)} className="label after:absolute after:inset-0">
                      {o.id}
                    </button>
                  </td>
                  <td className="max-md:order-3">
                    {o.customer.name}
                    <span className="block text-sm">{o.customer.city}</span>
                  </td>
                  <td className="tabular-nums max-md:hidden">{o.cans} {o.cans === 1 ? "can" : "cans"}</td>
                  <td className="whitespace-nowrap max-md:order-5 max-md:text-sm">
                    {formatDate(o.placed)}
                    <span className="block text-sm max-md:inline max-md:before:content-[',_']">{formatTime(o.placed)}</span>
                  </td>
                  <td className="max-md:order-2 max-md:text-right">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="label text-right tabular-nums max-md:order-4">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pager page={at} pages={pages} onChange={setPage} />
      </Card>
      <OrderSheet order={orders.find((o) => o.id === open) ?? null} onClose={() => setOpen(null)} />
    </>
  );
}
