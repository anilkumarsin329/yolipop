"use client";

import { useRef, type ReactNode } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/motion";

/** Fades children up as they enter. With `stagger`, animates direct children one by one. */
export function Reveal({ children, className, stagger = 0, y = 40, delay = 0 }: { children: ReactNode; className?: string; stagger?: number; y?: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, (root) => {
    gsap.from(stagger ? [...root.children] : root, {
      y,
      autoAlpha: 0,
      duration: 1,
      delay,
      ease: "expo.out",
      stagger,
      scrollTrigger: { trigger: root, start: "top 88%", once: true },
    });
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
