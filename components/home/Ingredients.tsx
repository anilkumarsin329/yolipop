"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { flavours } from "@/config/flavours";
import { nutritionNotice } from "@/config/content";
import { flavourFruits } from "@/lib/brand/fruit-svgs";
import { cn } from "@/lib/utils";
import { Headline } from "@/components/motion/Headline";
import { Wave } from "@/components/ui/Wave";
import { BenefitIcon } from "./BenefitIcon";

const items = [
  ...flavours.flatMap((f) => f.notes.map((n, i) => ({ name: n.name, copy: n.copy, found: `Found in ${f.name}`, color: f.bg, image: `/images/campaign/fruit-${flavourFruits[f.key][i]}.webp` }))),
  { name: "Prebiotic fibre", copy: nutritionNotice, found: "The idea behind every can", color: "#7ED957", image: null },
];

export function Ingredients() {
  const [active, setActive] = useState(0);
  const item = items[active];
  return (
    <section className="relative bg-lime-tint pt-24 pb-28 md:pt-36 md:pb-44">
      <Wave color="#E3F7D9" className="absolute inset-x-0 bottom-full translate-y-px" />
      <div className="shell">
        <Headline lines={["Good ingredients.", "Great vibes."]} className="display-lg max-md:text-[11.6vw]" />
        <MotionConfig reducedMotion="user">
          <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-2 md:items-center">
            <div className="relative order-first mx-auto aspect-square w-full max-w-[21rem] md:order-last md:max-w-[36rem]">
              <motion.div className="blob blob-spin absolute inset-[4%]" animate={{ backgroundColor: item.color }} transition={{ duration: 0.6 }} />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={item.name} className="absolute inset-0 grid place-items-center" initial={{ scale: 0.3, rotate: -70, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.4, rotate: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 170, damping: 17 }}>
                  {item.image ? (
                    <Image src={item.image} alt="" width={640} height={640} sizes="(min-width: 768px) 40vw, 80vw" className="float w-[86%]" />
                  ) : (
                    <div className="w-[52%]">
                      <BenefitIcon name="fiber" />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <div>
              <ul className="flex flex-wrap gap-2 md:flex-col md:gap-0">
                {items.map((it, i) => (
                  <li key={it.name}>
                    <button
                      type="button"
                      aria-pressed={i === active}
                      onClick={() => setActive(i)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                      className={cn(
                        "title text-left transition-[color,translate,background-color] duration-500 ease-out-expo max-md:rounded-full max-md:px-4 max-md:py-3 max-md:text-lg md:py-[0.09em] md:text-[clamp(2.4rem,4.6vw,4.75rem)]",
                        i === active ? "text-grape max-md:bg-grape max-md:text-cream md:translate-x-6" : "text-plum/65 hover:text-plum max-md:bg-white",
                      )}
                    >
                      {it.name}
                    </button>
                  </li>
                ))}
              </ul>
              <div aria-live="polite" className="mt-6 min-h-32 max-w-md md:mt-9 md:pl-6">
                <p className="text-lg md:text-xl">{item.copy}</p>
                <p className="label mt-2">{item.found}</p>
              </div>
            </div>
          </div>
        </MotionConfig>
      </div>
    </section>
  );
}
