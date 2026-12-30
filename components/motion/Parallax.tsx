"use client";

import { useRef, type ReactNode } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/motion";

/** Drifts vertically by `amount` percent of its own height across the viewport. */
export function Parallax({ children, className, amount = 12, rotate = 0 }: { children: ReactNode; className?: string; amount?: number; rotate?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, (root) => {
    gsap.fromTo(
      root,
      { yPercent: amount, rotate: -rotate },
      { yPercent: -amount, rotate, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
