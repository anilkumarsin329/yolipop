"use client";

import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Campaign headline whose lines rise out of a mask. */
export function Headline({ lines, as: Tag = "h2", className, immediate = false }: { lines: string[]; as?: "h1" | "h2" | "h3"; className?: string; immediate?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGsap(ref, (root) => {
    gsap.from(root.querySelectorAll(".line-mask > span"), {
      yPercent: 112,
      rotate: 3,
      transformOrigin: "0 100%",
      duration: 1.15,
      ease: "expo.out",
      stagger: 0.09,
      ...(immediate ? { delay: 0.1 } : { scrollTrigger: { trigger: root, start: "top 86%", once: true } }),
    });
  });
  return (
    <Tag ref={ref} className={cn("display", className)}>
      {lines.map((line, i) => (
        <span key={line} className="line-mask">
          <span>
            {line}
            {i < lines.length - 1 && " "}
          </span>
        </span>
      ))}
    </Tag>
  );
}
