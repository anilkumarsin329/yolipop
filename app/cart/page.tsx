import type { Metadata } from "next";
import { CartPage } from "@/components/cart/CartPage";
import { Headline } from "@/components/motion/Headline";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function Page() {
  return (
    <div className="shell min-h-svh pt-32 pb-44 md:pt-40 md:pb-64">
      <Headline as="h1" immediate lines={["Your cart."]} className="display-lg text-grape" />
      <CartPage />
    </div>
  );
}
