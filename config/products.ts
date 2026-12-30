import { flavours, type Flavour } from "./flavours";

/** Demo catalogue. Every price here is a placeholder. */
export interface Pack {
  id: string;
  label: string;
  cans: number;
  /** Rupees */
  price: number;
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  moods: string[];
  flavour: Flavour;
  packs: Pack[];
  images: { src: string; alt: string; kind: "scene" | "cutout" }[];
}

const packs: Pack[] = [
  { id: "single", label: "Single can", cans: 1, price: 99 },
  { id: "six", label: "Pack of 6", cans: 6, price: 549 },
  { id: "twelve", label: "Pack of 12", cans: 12, price: 999 },
];

const copy: Record<string, Pick<Product, "tagline" | "description" | "moods">> = {
  "strawberry-hibiscus": {
    tagline: "Ripe berry, petal-soft finish.",
    description:
      "Juicy strawberry up front, then tart, floral hibiscus drifting in behind it. Bright pink, properly fizzy and best served so cold the can sweats.",
    moods: ["Fruity", "Floral", "Refreshing"],
  },
  "mango-passion": {
    tagline: "A holiday in a can.",
    description:
      "Round, golden mango with a sharp wink of passion fruit. It starts sunny, turns tangy and disappears faster than you planned.",
    moods: ["Tropical", "Tangy", "Vibrant"],
  },
  "blueberry-lime": {
    tagline: "Bold berry, clean snap.",
    description:
      "Dark, jammy blueberry cut through with a squeeze of lime. The bold one in the family, with the crispest finish of the three.",
    moods: ["Bold", "Crisp", "Refreshing"],
  },
};

export const products: Product[] = flavours.map((flavour) => ({
  slug: flavour.slug,
  name: flavour.name,
  ...copy[flavour.slug],
  flavour,
  packs,
  images: [
    { src: `/images/products/${flavour.slug}-scene.webp`, alt: `${flavour.name} can with fresh fruit and ice`, kind: "scene" },
    { src: `/images/products/${flavour.slug}-front.webp`, alt: `Front of the ${flavour.name} can`, kind: "cutout" },
    { src: `/images/products/${flavour.slug}-angle.webp`, alt: `${flavour.name} can tilted to one side`, kind: "cutout" },
    { src: `/images/products/${flavour.slug}-top.webp`, alt: `Lid and pull tab of the ${flavour.name} can`, kind: "scene" },
  ],
}));

export const moods = [...new Set(products.flatMap((p) => p.moods))];
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const cutout = (p: Product) => p.images[1];

export function searchProducts(query: string, list = products) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((p) => {
    const haystack = [p.name, p.tagline, p.description, ...p.moods, ...p.flavour.notes.map((n) => n.name)].join(" ").toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}

/** Demo delivery rules used by the cart and checkout. */
export const delivery = { fee: 49, freeOver: 499 };
export const deliveryFor = (subtotal: number) => (subtotal === 0 || subtotal >= delivery.freeOver ? 0 : delivery.fee);
