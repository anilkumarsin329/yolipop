import { site } from "@/config/site";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat(site.locale, { day: "numeric", month: "short" });
const full = new Intl.DateTimeFormat(site.locale, { day: "numeric", month: "short", year: "numeric" });
const time = new Intl.DateTimeFormat(site.locale, { hour: "numeric", minute: "2-digit" });

export const formatNumber = (n: number) => n.toLocaleString(site.locale);
export const compactMoney = (n: number) => `₹${compact.format(n)}`;
export const formatDay = (t: number) => day.format(t);
export const formatDate = (t: number) => full.format(t);
export const formatTime = (t: number) => time.format(t);

/** Saves rows as a CSV the person can open in a spreadsheet. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => `"${String(v).replace(/"/g, '""').replace(/^[=+\-@]/, "'$&")}"`;
  const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
