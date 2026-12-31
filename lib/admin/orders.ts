import { deliveryFor, products } from "@/config/products";

export const statuses = ["new", "packed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof statuses)[number];

export interface OrderLine {
  slug: string;
  name: string;
  packLabel: string;
  cans: number;
  quantity: number;
  price: number;
}
export interface Order {
  id: string;
  placed: number;
  customer: Customer;
  lines: OrderLine[];
  payment: string;
  status: OrderStatus;
  subtotal: number;
  delivery: number;
  total: number;
  cans: number;
}
export interface Customer {
  id: string;
  name: string;
  email: string;
  city: string;
}

export const DAY = 86_400_000;
export const HISTORY_DAYS = 180;

const cities = ["Mumbai", "Pune", "Delhi", "Bengaluru", "Jaipur", "Lucknow", "Kolkata", "Hyderabad", "Chennai", "Indore"];
const names =
  "Aarav Mehta,Diya Nair,Kabir Sethi,Ananya Rao,Vihaan Joshi,Ira Kapoor,Reyansh Gupta,Myra Shah,Arjun Pillai,Sara Khan,Ishaan Verma,Tara Bose,Rohan Kulkarni,Zoya Ansari,Dev Malhotra,Naina Iyer,Yash Agarwal,Kiara Fernandes,Neel Banerjee,Riya Chawla,Aditya Menon,Meher Gill,Samar Saxena,Anika Desai,Om Patil,Pihu Sharma,Karan Thakur,Leela Krishnan,Veer Chauhan,Aisha Siddiqui,Manav Jain,Trisha Dutta,Farhan Qureshi,Nitya Reddy,Jai Bhatt,Esha Mathur";
const people = names.split(",").map((n) => n.split(" "));
/** Invented people for the demo: every first name paired with several surnames. */
const customers: Customer[] = Array.from({ length: 432 }, (_, i) => {
  const first = people[i % people.length][0];
  const last = people[(i + Math.floor(i / people.length) * 5) % people.length][1];
  return { id: `c${i + 1}`, name: `${first} ${last}`, email: `${first}.${last}@example.com`.toLowerCase(), city: cities[(i * 7 + Math.floor(i / 10)) % cities.length] };
});

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function startOfDay(time: number, daysAgo = 0) {
  const d = new Date(time);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.getTime();
}

function statusFor(age: number, r: number, cancelled: boolean): OrderStatus {
  if (cancelled) return "cancelled";
  if (age < 1) return r < 0.8 ? "new" : "packed";
  if (age < 2) return r < 0.25 ? "new" : r < 0.7 ? "packed" : "shipped";
  if (age < 5) return r < 0.8 ? "shipped" : "delivered";
  return "delivered";
}

/**
 * Builds the demo order history. A calendar date always produces the same orders, so
 * saved status changes stay attached to the right order as days pass.
 */
export function buildOrders(now: number): Order[] {
  const orders: Order[] = [];
  for (let ago = 0; ago < HISTORY_DAYS; ago++) {
    const start = startOfDay(now, ago);
    const date = new Date(start);
    const dayNumber = Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY);
    const rnd = random(dayNumber * 7919);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const season = Math.sin(dayNumber / 9) * 1.6 + Math.sin(dayNumber / 31) * 1.4;
    const count = Math.max(3, Math.round(7 + season + (weekend ? 4 : 0) + rnd() * 4));
    for (let i = 0; i < count; i++) {
      const placed = start + Math.floor((8 + rnd() * 15.5) * 3_600_000);
      const customer = customers[Math.floor(rnd() ** 1.5 * customers.length)];
      const cancelled = rnd() < 0.04;
      const mood = rnd();
      const payment = rnd();
      const chosen = new Map<string, OrderLine>();
      for (let n = rnd() < 0.55 ? 1 : rnd() < 0.75 ? 2 : 3; n > 0; n--) {
        const pick = rnd();
        const product = products[pick < 0.4 ? 0 : pick < 0.73 ? 1 : 2];
        const size = rnd();
        const pack = product.packs[size < 0.3 ? 0 : size < 0.78 ? 1 : 2];
        const quantity = pack.cans === 1 ? 1 + Math.floor(rnd() * 4) : 1 + Math.floor(rnd() * 1.4);
        chosen.set(product.slug + pack.id, { slug: product.slug, name: product.name, packLabel: pack.label, cans: pack.cans, quantity, price: pack.price });
      }
      if (placed > now) continue;
      const lines = [...chosen.values()];
      const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
      orders.push({
        id: `YP${dayNumber - 20000}${String(i + 1).padStart(2, "0")}`,
        placed,
        customer,
        lines,
        payment: payment < 0.6 ? "UPI" : payment < 0.82 ? "Card" : "Cash on delivery",
        status: statusFor((now - placed) / DAY, mood, cancelled),
        subtotal,
        delivery: deliveryFor(subtotal),
        total: subtotal + deliveryFor(subtotal),
        cans: lines.reduce((n, l) => n + l.cans * l.quantity, 0),
      });
    }
  }
  return orders.sort((a, b) => b.placed - a.placed);
}

/** Totals for a set of orders. Cancelled orders don't count as sales. */
export function totals(orders: Order[]) {
  const sold = orders.filter((o) => o.status !== "cancelled");
  const revenue = sold.reduce((n, o) => n + o.total, 0);
  return { revenue, orders: sold.length, average: sold.length ? revenue / sold.length : 0, cans: sold.reduce((n, o) => n + o.cans, 0) };
}
