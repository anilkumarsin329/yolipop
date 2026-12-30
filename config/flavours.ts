/**
 * Visual identity and tasting copy for each flavour. Drives page colour, the 3D
 * labels and the artwork. Demo prices live in config/products.ts.
 */
export type FlavourKey = "strawberry" | "mango" | "blueberry";

export interface Flavour {
  key: FlavourKey;
  slug: string;
  name: string;
  lines: [string, string];
  mood: string;
  line: string;
  /** Section background */
  bg: string;
  /** Soft tint for cards and panels */
  tint: string;
  /** Can body colour */
  can: string;
  /** Readable text on `bg` and `tint` */
  ink: string;
  accent: string;
  notes: { name: string; copy: string }[];
}

export const flavours: Flavour[] = [
  {
    key: "strawberry",
    slug: "strawberry-hibiscus",
    name: "Strawberry Hibiscus",
    lines: ["Strawberry", "Hibiscus"],
    mood: "Fruity, floral, refreshing",
    line: "Ripe berry up front, a petal-soft floral finish. Tastes like the first warm evening of the year.",
    bg: "#FF75B7",
    tint: "#FFE1EF",
    can: "#FF4E9F",
    ink: "#32105C",
    accent: "#7025CB",
    notes: [
      { name: "Strawberry", copy: "Juicy and bright. The first thing you taste." },
      { name: "Hibiscus", copy: "Tart, floral and a little bit fancy." },
    ],
  },
  {
    key: "mango",
    slug: "mango-passion",
    name: "Mango Passion",
    lines: ["Mango", "Passion"],
    mood: "Tropical, tangy, vibrant",
    line: "Golden mango meets sharp passion fruit. A holiday that happens to come in a can.",
    bg: "#FFC533",
    tint: "#FFF0C9",
    can: "#FFB300",
    ink: "#32105C",
    accent: "#7025CB",
    notes: [
      { name: "Mango", copy: "Round, golden, gloriously sticky-fingered." },
      { name: "Passion fruit", copy: "The tangy wink that keeps it lively." },
    ],
  },
  {
    key: "blueberry",
    slug: "blueberry-lime",
    name: "Blueberry Lime",
    lines: ["Blueberry", "Lime"],
    mood: "Bold, crisp, refreshing",
    line: "Deep blueberry with a clean snap of lime. Bold at the start, crisp at the end.",
    bg: "#A783F5",
    tint: "#ECE4FF",
    can: "#7025CB",
    ink: "#32105C",
    accent: "#7ED957",
    notes: [
      { name: "Blueberry", copy: "Dark, jammy and properly bold." },
      { name: "Lime", copy: "A zingy squeeze that cuts right through." },
    ],
  },
];

export const flavourBySlug = (slug: string) => flavours.find((f) => f.slug === slug);
