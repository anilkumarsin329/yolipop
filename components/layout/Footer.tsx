import Image from "next/image";
import Link from "next/link";
import { mainNav, site } from "@/config/site";
import { products } from "@/config/products";
import { Wave } from "@/components/ui/Wave";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

const link = "inline-block py-1.5 decoration-2 underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="relative bg-lilac text-plum">
      <Wave color="#A783F5" className="absolute inset-x-0 bottom-full translate-y-px" />
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 pt-14 pb-10 sm:grid-cols-3 md:pt-20 lg:grid-cols-12">
        <div className="col-span-2 sm:col-span-3 lg:col-span-4">
          <Image src="/images/logo-full.webp" alt="YOLIPOP prebiotic sparkling soda. Good vibes. Happy guts." width={1400} height={636} sizes="(min-width: 768px) 460px, 90vw" className="w-full max-w-[28rem]" />
        </div>
        <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-6">
          <h2 className="title mb-3 text-xl">Explore</h2>
          <ul>
            {mainNav.map((n) => (
              <li key={n.href}>
                <Link className={link} href={n.href}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Shop" className="lg:col-span-2">
          <h2 className="title mb-3 text-xl">Shop</h2>
          <ul>
            {products.map((p) => (
              <li key={p.slug}>
                <Link className={link} href={`/products/${p.slug}`}>
                  {p.name}
                </Link>
              </li>
            ))}
            <li>
              <Link className={link} href="/cart">
                Your cart
              </Link>
            </li>
          </ul>
        </nav>
        <div className="col-span-2 sm:col-span-1 lg:col-span-3">
          <h2 className="title mb-3 text-xl">Say hello</h2>
          <p className="py-1.5">{site.contactEmail}</p>
          <p className="text-sm">Placeholder address</p>
          <a href={site.instagramUrl} target="_blank" rel="noreferrer" aria-label="YOLIPOP on Instagram (opens in a new tab)" className="mt-4 grid size-12 place-items-center rounded-full bg-plum text-cream transition-transform duration-300 ease-pop hover:-rotate-12 hover:scale-110">
            <InstagramIcon />
          </a>
        </div>
      </div>
      <div className="shell flex flex-col gap-3 pb-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 YOLIPOP. All rights reserved.</p>
        <div className="flex gap-6">
          <Link className={link} href="/privacy">
            Privacy Policy
          </Link>
          <Link className={link} href="/terms">
            Terms and Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
