"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { reviews } from "@/config/content";
import { flavours } from "@/config/flavours";
import { Headline } from "@/components/motion/Headline";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const tilt = ["-rotate-2", "rotate-1 md:translate-y-8", "-rotate-1", "rotate-2 md:translate-y-6", "-rotate-1"];

export function Reviews() {
  const track = useRef<HTMLUListElement>(null);
  const move = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <section className="overflow-hidden bg-cream py-24 md:py-36">
      <div className="shell flex flex-wrap items-end justify-between gap-6">
        <Headline lines={["The good vibes", "are real."]} className="display-lg max-md:text-[12.4vw]" />
        <div className="flex items-center gap-2">
          {[
            { dir: -1, label: "Previous reviews", Icon: ArrowLeft },
            { dir: 1, label: "More reviews", Icon: ArrowRight },
          ].map(({ dir, label, Icon }) => (
            <button key={dir} type="button" aria-label={label} onClick={() => move(dir)} className="grid size-14 place-items-center rounded-full bg-plum text-cream transition-[background-color,scale] duration-300 ease-pop hover:scale-108 hover:bg-grape">
              <Icon size={22} strokeWidth={3} />
            </button>
          ))}
        </div>
      </div>
      {reviews.isDemo && (
        <p className="shell mt-6">
          <span className="label inline-block rounded-full bg-mango px-4 py-2">Sample reviews, shown as a design preview</span>
        </p>
      )}
      <Reveal className="mt-6">
        <ul ref={track} tabIndex={0} aria-label="Reviews" className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-[max(1.25rem,4vw)] px-[max(1.25rem,4vw)] pt-8 pb-20 [scrollbar-width:none] md:gap-7">
          {reviews.items.map((r, i) => {
            const f = flavours.find((x) => x.key === r.flavour)!;
            return (
              <li key={r.quote} className={cn("w-[min(82vw,30rem)] shrink-0 snap-start transition-transform duration-500 ease-pop hover:rotate-0", tilt[i])}>
                <figure className="relative flex h-full min-h-[20rem] flex-col justify-between rounded-[2.5rem] p-8 text-plum md:min-h-[24rem] md:p-10" style={{ background: f.bg }}>
                  <blockquote className="title text-[1.65rem] leading-[1.12] text-balance md:text-[2.1rem]">&ldquo;{r.quote}&rdquo;</blockquote>
                  <figcaption className="mt-8">
                    <span className="label block">{r.name}</span>
                    <span>{f.name}</span>
                  </figcaption>
                  <svg aria-hidden viewBox="0 0 60 40" className="absolute top-full left-12 w-14 -translate-y-px" fill={f.bg}>
                    <path d="M0 0h52C46 20 30 36 6 40 14 28 12 12 0 0z" />
                  </svg>
                </figure>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}
