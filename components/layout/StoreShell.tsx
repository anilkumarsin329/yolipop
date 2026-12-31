import { Suspense, type ReactNode } from "react";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Panels } from "./Panels";

/** Everything around a storefront page. The admin area has its own frame. */
export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Suspense>
        <Header />
      </Suspense>
      <main id="main">{children}</main>
      <Footer />
      <Suspense>
        <Panels />
      </Suspense>
    </>
  );
}
