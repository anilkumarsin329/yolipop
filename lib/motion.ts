import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** The page's smooth scroller, when one is running. */
export const scroller: { current: Lenis | null } = { current: null };

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
