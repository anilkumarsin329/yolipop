import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Headline } from "@/components/motion/Headline";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductDetail } from "@/components/products/ProductDetail";
import { getProduct, products } from "@/config/products";

export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return { title: "Flavour not found" };
  return { title: product.name, description: product.description, openGraph: { title: `${product.name} | YOLIPOP`, description: product.description, images: [product.images[0].src] } };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  return (
    <div className="pb-44 md:pb-64">
      <div className="shell pt-24 md:pt-28">
        <ProductDetail key={product.slug} slug={product.slug} />
      </div>
      <section className="shell mt-28 md:mt-40">
        <Headline lines={["Meet the others."]} className="display-md" />
        <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2">
          {products
            .filter((p) => p.slug !== product.slug)
            .map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
        </div>
      </section>
    </div>
  );
}
