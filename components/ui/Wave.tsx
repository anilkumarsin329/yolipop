import { cn } from "@/lib/utils";

/** Liquid edge between two colour fields. Sits flush on the section it belongs to. */
export function Wave({ color, flip, className }: { color: string; flip?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className={cn("pointer-events-none block h-[clamp(40px,7vw,120px)] w-full", flip && "rotate-180", className)}>
      <path fill={color} d="M0 121V62c110-44 214-52 338-22 130 31 214 58 344 34 118-22 190-70 322-66 138 4 214 66 436 38v75z" />
    </svg>
  );
}
