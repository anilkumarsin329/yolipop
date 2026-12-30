"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { MoveHorizontal } from "lucide-react";
import { products } from "@/config/products";
import { useGsap } from "@/hooks/useGsap";
import { useSpin } from "@/hooks/useSpin";
import { useStageMode } from "@/hooks/useStageMode";
import { useVisibleMount } from "@/hooks/useVisibleMount";
import { ScrollTrigger, gsap } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AddToCart } from "@/components/products/AddToCart";

const ShowcaseStage = dynamic(() => import("@/components/three/ShowcaseStage"), { ssr: false });

const beats = [
  { word: "Chill it.", copy: "Fridge, freezer drawer, bucket of ice. The colder the can, the better the first sip.", at: "landscape:left-[4vw] landscape:bottom-[14svh]" },
  { word: "Crack it.", copy: "That tsss is the sound of your afternoon turning around.", at: "landscape:left-[4vw] landscape:top-[calc(50%+10vw)]" },
  { word: "Sip it.", copy: "Big fruit up front, clean fizz behind it, and a finish that makes you check how much is left.", at: "landscape:right-[4vw] landscape:top-[calc(50%+10vw)]" },
  { word: "Repeat.", copy: "Three flavours. One very good habit.", at: "landscape:left-[4vw] landscape:bottom-[14svh]" },
];
const grounds = ["#A783F5", "#FF75B7", "#FFC533", "#7ED957"];

export function Showcase() {
  const root = useRef<HTMLElement>(null);
  const { state, handlers } = useSpin();
  const can3D = useStageMode();
  const { mounted, active } = useVisibleMount(root, can3D, 1500);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  useEffect(() => () => setReady(false), []);
  const [pick, setPick] = useState(2);
  const product = products[pick];

  useGsap(root, (el) => {
    const last = beats.length - 1;
    ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: (s) => (state.current.t = s.progress * last), onRefresh: (s) => (state.current.t = s.progress * last) });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } });
    beats.forEach((_, i) => {
      const beat = `[data-beat="${i}"]`;
      if (i > 0) {
        tl.to("[data-ground]", { backgroundColor: grounds[i], duration: 0.4 }, i - 0.7);
        tl.fromTo(`${beat} [data-word]`, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3 }, i - 0.42);
        tl.fromTo(`${beat} [data-copy]`, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25 }, i - 0.32);
      }
      if (i < last) {
        tl.to(`${beat} [data-word]`, { yPercent: -70, autoAlpha: 0, duration: 0.3 }, i + 0.28);
        tl.to(`${beat} [data-copy]`, { y: -50, autoAlpha: 0, duration: 0.25 }, i + 0.28);
      }
    });
    tl.to({}, { duration: 0.001 }, last);
  });

  return (
    <section ref={root} className="relative motion-safe:h-[430svh]" aria-label="How to enjoy YOLIPOP">
      <div data-ground {...handlers} className="touch-pan-y overflow-hidden bg-lilac text-plum select-none motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:cursor-grab motion-safe:active:cursor-grabbing motion-reduce:py-24">
        <div className="pointer-events-none z-10 motion-safe:absolute motion-safe:inset-0">
          {mounted && (
            <div className="size-full transition-opacity duration-500" style={{ opacity: ready ? 1 : 0 }}>
              <ShowcaseStage state={state} flavour={product.flavour.key} active={active} onReady={markReady} />
            </div>
          )}
          <Image src={product.images[1].src} alt={product.images[1].alt} width={528} height={1400} sizes="40vw" className={cn("h-[62svh] w-auto transition-opacity motion-safe:absolute motion-safe:top-1/2 motion-safe:left-1/2 motion-safe:-translate-1/2 motion-reduce:mx-auto", ready && "opacity-0")} />
        </div>

        {beats.map((b, i) => (
          <div key={b.word} data-beat={i} className={cn("pointer-events-none motion-reduce:mt-10 motion-reduce:text-center", i > 0 && "motion-safe:[&_[data-copy]]:opacity-0 motion-safe:[&_[data-word]]:opacity-0")}>
            <h2 data-word className={cn("display inset-x-0 z-[5] text-center text-cream motion-safe:absolute motion-safe:top-[11svh] motion-safe:text-[min(19vw,38svh)] motion-reduce:text-[clamp(3rem,8vw,7rem)] motion-reduce:text-plum landscape:motion-safe:top-1/2 landscape:motion-safe:-mt-[0.46em]", i === 2 && "motion-safe:landscape:pr-[4vw] motion-safe:landscape:text-right")}>
              {b.word}
            </h2>
            <div data-copy className={cn("z-20 motion-safe:absolute portrait:inset-x-5 portrait:bottom-[13.5svh] portrait:rounded-3xl portrait:bg-cream portrait:p-5 landscape:w-[21rem] short:w-[15rem] motion-reduce:mx-auto motion-reduce:mt-4 motion-reduce:portrait:mx-5 motion-reduce:[&>div]:justify-center", b.at)}>
              <p className="text-lg leading-snug font-medium md:text-xl short:text-base">{b.copy}</p>
              {i === beats.length - 1 && (
                <div className="pointer-events-auto mt-4 flex flex-wrap gap-2">
                  <AddToCart slug={product.slug} name={product.name} />
                  <Link href="/shop" className="btn btn-cream portrait:bg-lilac-tint">
                    Shop all
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}

        <div className="inset-x-0 bottom-[3.2svh] z-20 flex items-center justify-center gap-4 motion-safe:absolute motion-reduce:mt-8">
          <fieldset className="flex gap-1.5 rounded-full bg-cream p-1.5">
            <legend className="sr-only">Choose the can</legend>
            {products.map((p, i) => (
              <label key={p.slug} className="grid size-11 cursor-pointer place-items-center rounded-full transition-shadow has-checked:shadow-[inset_0_0_0_3px_var(--color-plum)] has-focus-visible:outline-3 has-focus-visible:outline-grape">
                <input type="radio" name="showcase-can" checked={pick === i} onChange={() => setPick(i)} className="sr-only" />
                <span className="sr-only">{p.name}</span>
                <span className="size-7 rounded-full" style={{ background: p.flavour.can }} />
              </label>
            ))}
          </fieldset>
          <p className="label hidden h-14 items-center gap-2 rounded-full bg-cream px-5 motion-safe:landscape:flex short:!hidden">
            <MoveHorizontal size={18} strokeWidth={2.6} aria-hidden /> Drag to spin
          </p>
        </div>
      </div>
    </section>
  );
}
