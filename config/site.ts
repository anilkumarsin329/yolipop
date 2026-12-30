export const site = {
  name: "YOLIPOP",
  tagline: "Good vibes. Happy guts.",
  category: "Prebiotic Sparkling Soda",
  description:
    "YOLIPOP is a prebiotic sparkling soda with big flavour and feel-good vibes. Meet Strawberry Hibiscus, Mango Passion and Blueberry Lime.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: "INR",
  locale: "en-IN",
  /** Placeholders: replace before launch. */
  instagramUrl: "https://www.instagram.com/",
  contactEmail: "hello@yolipop.example",
} as const;

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Our Story", href: "/our-story" },
  { label: "Gut Health", href: "/gut-health" },
  { label: "Contact", href: "/contact" },
] as const;
