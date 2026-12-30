import { useEffect, useLayoutEffect, type RefObject } from "react";
import { gsap } from "@/lib/motion";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Runs GSAP code scoped to `ref` and reverts it on cleanup. Skipped entirely when
 * the visitor prefers reduced motion, leaving the server-rendered layout in place.
 */
export function useGsap(ref: RefObject<HTMLElement | null>, animate: (root: HTMLElement) => void | (() => void)) {
  useIsoLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => animate(root));
    return () => mm.revert();
  }, []);
}
