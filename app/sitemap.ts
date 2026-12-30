import type { MetadataRoute } from "next";
import { products } from "@/config/products";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/shop", "/our-story", "/gut-health", "/contact", ...products.map((p) => `/products/${p.slug}`)].map((path) => ({ url: `${site.url}${path}` }));
}
