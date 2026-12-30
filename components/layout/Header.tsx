"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Search, ShoppingBag, UserRound } from "lucide-react";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";

const iconButton = "relative grid size-11 place-items-center rounded-full transition-colors hover:bg-plum hover:text-cream";

export function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const open = useUI((s) => s.open);
  const panel = useUI((s) => s.panel);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 320);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn("fixed inset-x-0 top-0 z-50 px-3 transition-transform duration-500 ease-out-expo focus-within:translate-y-0 sm:px-5", hidden && !panel && "-translate-y-[120%]")}
      style={{ viewTransitionName: "site-header" }}
    >
      <div
        className={cn(
          "mx-auto mt-3 flex h-16 max-w-[88rem] items-center justify-between rounded-full pr-2.5 pl-5 transition-[background-color,box-shadow] duration-500 sm:h-[4.5rem] sm:pr-3 sm:pl-7",
          scrolled ? "bg-cream shadow-[0_10px_40px_-14px_rgb(50_16_92/0.35)]" : "bg-transparent",
        )}
      >
        <Link href="/" aria-label="YOLIPOP home" className="group shrink-0">
          <Image src="/images/logo.webp" alt="YOLIPOP" width={760} height={250} priority sizes="150px" className="w-[112px] transition-transform duration-500 ease-pop group-hover:-rotate-3 group-hover:scale-105 sm:w-[136px]" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href) || (item.href === "/shop" && pathname.startsWith("/products"));
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} className="group relative block rounded-full px-4 py-2.5">
                    {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-mango" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="label relative block h-[1.4em] overflow-hidden leading-[1.4]">
                      <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">{item.label}</span>
                      <span aria-hidden className="block text-grape transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">
                        {item.label}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" aria-label="Search" onClick={() => open("search")} className={iconButton}>
            <Search size={20} strokeWidth={2.4} />
          </button>
          <button type="button" aria-label="Account" onClick={() => open("account")} className={cn(iconButton, "hidden sm:grid")}>
            <UserRound size={20} strokeWidth={2.4} />
          </button>
          <button type="button" aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => open("cart")} className={iconButton}>
            <ShoppingBag size={20} strokeWidth={2.4} />
            {count > 0 && (
              <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }} className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-grape px-1 font-label text-[11px] font-extrabold text-cream">
                {count}
              </motion.span>
            )}
          </button>
          <Link href="/shop" className="btn btn-grape btn-sm ml-2 hidden md:inline-flex">
            Shop Now
          </Link>
          <button type="button" aria-label="Open menu" aria-expanded={panel === "menu"} onClick={() => open("menu")} className="group ml-1 grid size-11 place-items-center rounded-full bg-plum lg:hidden">
            <span className="flex w-5 flex-col items-end gap-[5px]">
              <span className="h-[2.5px] w-full rounded-full bg-cream" />
              <span className="h-[2.5px] w-3/5 rounded-full bg-cream transition-[width] group-hover:w-full" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
