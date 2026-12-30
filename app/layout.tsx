import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { DM_Sans, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Panels } from "@/components/layout/Panels";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { site } from "@/config/site";
import "./globals.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["700", "800"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Prebiotic sparkling soda`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title: "Soda that loves your gut.", description: site.description, images: ["/images/campaign/og.jpg"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FFF8F0" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${dmSans.variable} ${jakarta.variable}`}>
      <body>
        <a href="#main" className="btn btn-plum fixed top-3 left-3 z-[70] -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <SmoothScroll />
        <Suspense>
          <Header />
        </Suspense>
        <main id="main">{children}</main>
        <Footer />
        <Suspense>
          <Panels />
        </Suspense>
      </body>
    </html>
  );
}
