import { delivery, products } from "./products";
import { reviews as storeReviews } from "./content";
import { site } from "./site";

/**
 * Demo sign-in for the admin preview. It ships to the browser and protects nothing:
 * replace it with real server-side sign-in before connecting any real data.
 */
export const demoLogin = { email: "admin@yolipop.example", password: "good-vibes" };

export interface AdminProduct {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  prices: { single: number; six: number; twelve: number };
  /** Cans on hand */
  stock: number;
  visible: boolean;
  image: string | null;
  color: string;
  /** Added in the admin rather than part of the original range */
  added?: boolean;
}

export interface Discount {
  code: string;
  kind: "percent" | "amount";
  value: number;
  minimum: number;
  uses: number;
  active: boolean;
}

export type ReviewState = "pending" | "published" | "hidden";
export interface AdminReview {
  id: string;
  quote: string;
  name: string;
  slug: string;
  rating: number;
  state: ReviewState;
}

export interface AdminSettings {
  storeName: string;
  email: string;
  deliveryFee: number;
  freeOver: number;
  lowStock: number;
  notifyOrders: boolean;
  notifyStock: boolean;
}

const stock: Record<string, number> = { "strawberry-hibiscus": 1240, "mango-passion": 96, "blueberry-lime": 684 };

export const seed = () => ({
  products: products.map(
    (p): AdminProduct => ({
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      prices: { single: p.packs[0].price, six: p.packs[1].price, twelve: p.packs[2].price },
      stock: stock[p.slug] ?? 0,
      visible: true,
      image: p.images[1].src,
      color: p.flavour.bg,
    }),
  ),
  discounts: [
    { code: "FIRSTPOP", kind: "percent", value: 10, minimum: 0, uses: 148, active: true },
    { code: "SIXER", kind: "amount", value: 75, minimum: 549, uses: 62, active: true },
    { code: "MONSOON", kind: "percent", value: 15, minimum: 999, uses: 211, active: false },
  ] as Discount[],
  reviews: [
    { id: "r1", quote: "Arrived cold-looking and tasted even better. Ordering the 12 next time.", name: "Sample customer", slug: "blueberry-lime", rating: 5, state: "pending" },
    { id: "r2", quote: "Lovely flavour, but one can had a dent in it.", name: "Sample customer", slug: "mango-passion", rating: 3, state: "pending" },
    { id: "r3", quote: "Finally a soda my mum and I both like.", name: "Sample customer", slug: "strawberry-hibiscus", rating: 5, state: "pending" },
    ...storeReviews.items.map((r, i) => ({
      id: `s${i}`,
      quote: r.quote,
      name: r.name,
      slug: products.find((p) => p.flavour.key === r.flavour)!.slug,
      rating: i % 3 === 1 ? 4 : 5,
      state: "published",
    })),
  ] as AdminReview[],
  settings: {
    storeName: site.name,
    email: site.contactEmail,
    deliveryFee: delivery.fee,
    freeOver: delivery.freeOver,
    lowStock: 150,
    notifyOrders: true,
    notifyStock: true,
  } as AdminSettings,
});
