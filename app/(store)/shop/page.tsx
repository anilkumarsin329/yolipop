import type { Metadata } from "next";
import { Headline } from "@/components/motion/Headline";
import { ShopBrowser } from "@/components/products/ShopBrowser";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop YOLIPOP prebiotic sparkling soda in Strawberry Hibiscus, Mango Passion and Blueberry Lime.",
};

export default function ShopPage() {
  return (
    <div className="shell pt-32 pb-44 md:pt-40 md:pb-64">
      <Headline as="h1" immediate lines={["Pick your pop."]} className="display-lg text-grape" />
      <p className="mt-5 mb-10 max-w-lg text-lg md:mb-14 md:text-xl">Three flavours, all fizz. Prices are placeholders while we get ready to launch.</p>
      <ShopBrowser />
    </div>
  );
}
