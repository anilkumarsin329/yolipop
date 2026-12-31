"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { CupSoda, LayoutDashboard, LogOut, Menu, Package, Settings, Star, Store, TicketPercent, UsersRound } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/utils";
import { useAdmin, useOrders } from "@/store/admin";
import { useHydrated } from "@/store/cart";
import { Toaster } from "./parts";

const nav = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: Package },
  { href: "/admin/products", label: "Products", Icon: CupSoda },
  { href: "/admin/customers", label: "Customers", Icon: UsersRound },
  { href: "/admin/discounts", label: "Discounts", Icon: TicketPercent },
  { href: "/admin/reviews", label: "Reviews", Icon: Star },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { orders } = useOrders();
  const reviews = useAdmin((s) => s.reviews);
  const signOut = useAdmin((s) => s.signOut);
  const waiting: Record<string, number> = useMemo(
    () => ({ "/admin/orders": orders.filter((o) => o.status === "new").length, "/admin/reviews": reviews.filter((r) => r.state === "pending").length }),
    [orders, reviews],
  );
  const row = "label flex min-h-12 w-full items-center gap-3.5 rounded-2xl px-4 text-[0.9375rem] transition-colors";
  return (
    <>
      <nav aria-label="Admin">
        <ul className="flex flex-col gap-1">
          {nav.map(({ href, label, Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={cn(row, active ? "bg-mango text-plum" : "hover:bg-cream/12")}>
                  <Icon size={20} strokeWidth={2.4} aria-hidden />
                  {label}
                  {waiting[href] > 0 && (
                    <span className={cn("ml-auto grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs tabular-nums", active ? "bg-plum text-cream" : "bg-bubble text-plum")}>
                      {waiting[href]}
                      <span className="sr-only"> waiting</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto flex flex-col gap-1 pt-6">
        <p className="mb-3 rounded-2xl bg-cream/12 p-4 text-sm leading-snug">Demo data. Changes are saved in this browser only and don&apos;t reach the shop.</p>
        <Link href="/" className={cn(row, "hover:bg-cream/12")}>
          <Store size={20} strokeWidth={2.4} aria-hidden /> View shop
        </Link>
        <button type="button" onClick={signOut} className={cn(row, "hover:bg-cream/12")}>
          <LogOut size={20} strokeWidth={2.4} aria-hidden /> Log out
        </button>
      </div>
    </>
  );
}

const Logo = () => (
  <Link href="/admin" aria-label="Admin overview" className="inline-block rounded-2xl bg-cream px-4 py-2.5">
    <Image src="/images/logo.webp" alt="YOLIPOP" width={760} height={250} priority sizes="130px" className="w-28" />
  </Link>
);

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const signedIn = useAdmin((s) => s.signedIn);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (hydrated && !signedIn) router.replace("/admin/login");
  }, [hydrated, signedIn, router]);

  if (!hydrated || !signedIn) return <div className="min-h-svh bg-[#f6f1fb]" aria-busy="true" />;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-[#f6f1fb] lg:pl-[17rem]">
        <aside className="fixed inset-y-3 left-3 hidden w-[15.5rem] flex-col overflow-y-auto rounded-[2rem] bg-plum p-4 text-cream lg:flex">
          <div className="mb-6 px-1 pt-1">
            <Logo />
          </div>
          <NavList />
        </aside>
        <header className="sticky top-0 z-40 flex items-center justify-between bg-plum px-4 py-2.5 lg:hidden">
          <Logo />
          <button type="button" aria-label="Open admin menu" aria-expanded={menu} onClick={() => setMenu(true)} className="grid size-12 place-items-center rounded-full bg-mango text-plum">
            <Menu size={22} strokeWidth={2.6} />
          </button>
        </header>
        <main id="main" className="mx-auto max-w-[84rem] px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-9">
          {children}
        </main>
      </div>
      <AnimatePresence>
        {menu && (
          <Sheet key="menu" side="right" label="Admin menu" onClose={() => setMenu(false)} className="!w-[min(20rem,calc(100vw-1rem))] !bg-plum p-4 text-cream [&>button]:!bg-mango [&>button]:!text-plum">
            <p className="title px-4 pt-3 pb-6 text-2xl">Menu</p>
            <NavList onNavigate={() => setMenu(false)} />
          </Sheet>
        )}
      </AnimatePresence>
      <Toaster />
    </MotionConfig>
  );
}
