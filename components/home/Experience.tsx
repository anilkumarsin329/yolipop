"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";
import { benefits } from "@/config/content";
import { cutout, products } from "@/config/products";
import { AddToCart } from "@/components/products/AddToCart";
import { Headline } from "@/components/motion/Headline";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { useGsap } from "@/hooks/useGsap";
import { useStageMode } from "@/hooks/useStageMode";
import { useVisibleMount } from "@/hooks/useVisibleMount";
import { ScrollTrigger, gsap } from "@/lib/motion";
import { clamp, formatPrice, smoothstep } from "@/lib/utils";
import { useUI } from "@/store/ui";
import type { StageState } from "@/components/three/HomeStage";
import { BenefitIcon } from "./BenefitIcon";

const HomeStage = dynamic(() => import("@/components/three/HomeStage"), { ssr: false });

/** Backdrop for each scroll stage: hero, benefits, line-up, then one per flavour. */
const COLORS = ["#FFF8F0", "#7025CB", "#FFF8F0", ...products.map((p) => p.flavour.bg)];

const narrowQuery = "(max-width: 767px), (max-aspect-ratio: 9/10)";
const useNarrow = () =>
  useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(narrowQuery);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(narrowQuery).matches,
    () => false,
  );

/** Wavy top edge in a 100x100 box, `level` 0 (empty) to 1 (full). */
function wavePath(level: number, time: number, lag: number) {
  const top = 112 - level * 124 + lag * Math.sin(level * Math.PI) * 9;
  let d = "M0 100";
  for (let x = 0; x <= 100; x += 4) {
    const y = top + Math.sin(x * 0.075 + time * 1.5 + lag) * 2.6 + Math.sin(x * 0.16 - time * 1.1 + lag * 2) * 1.3;
    d += `L${x} ${y.toFixed(2)}`;
  }
  return `${d}L100 100Z`;
}

/**
 * Hero, benefits and flavours share one sticky 3D canvas. Sections scroll over it;
 * their position decides where the cans fly and which colour floods in.
 */
export function Experience() {
  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const waves = useRef<(SVGPathElement | null)[]>([]);
  const state = useRef<StageState>({ t: 0, px: 0, py: 0 });
  const can3D = useStageMode();
  const narrow = useNarrow();
  const { mounted, active } = useVisibleMount(root, can3D);
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const live = mounted && ready;

  useGsap(root, (el) => {
    const sections = [...el.querySelectorAll<HTMLElement>("[data-stage]")];
    let anchors: number[] = [];
    const measure = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const vh = window.innerHeight;
      anchors = sections.map((s, i) => (i === 0 ? top : top + s.offsetTop + (s.offsetHeight - vh) / 2));
    };
    measure();
    el.dataset.motion = "on";

    const readScroll = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < anchors.length - 2 && y > anchors[i + 1]) i++;
      state.current.t = clamp(i + (y - anchors[i]) / (anchors[i + 1] - anchors[i]), 0, anchors.length - 1);
    };
    readScroll();

    let painted = "";
    const paint = (time: number) => {
      const { t } = state.current;
      const i = Math.min(Math.floor(t), COLORS.length - 2);
      const f = t - i;
      // The hero's flood is drawn in 3D when available; swap the page colour underneath once it covers.
      const flood = i === 0 && el.dataset.live === "true" ? (f > 0.76 ? 1 : 0) : smoothstep(0.2, 0.8, f);
      const key = `${i}:${flood}`;
      const moving = flood > 0 && flood < 1;
      if (key === painted && !moving) return;
      painted = key;
      backdrop.current!.style.backgroundColor = COLORS[flood >= 1 ? i + 1 : i];
      waves.current.forEach((p, k) => {
        if (!p) return;
        p.style.display = moving ? "" : "none";
        if (!moving) return;
        p.setAttribute("fill", COLORS[i + 1]);
        p.setAttribute("d", wavePath(clamp(flood * 1.08), time, k === 0 ? 0 : 1.4));
      });
    };

    const trigger = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom top", onUpdate: readScroll, onRefresh: () => { measure(); readScroll(); } });
    gsap.ticker.add(paint);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      state.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Oversized flavour names slide apart as their can arrives.
    el.querySelectorAll<HTMLElement>("[data-name]").forEach((name) => {
      gsap.from(name.children, {
        xPercent: (i) => (i ? 45 : -45),
        ease: "none",
        scrollTrigger: { trigger: name.closest("[data-stage]"), start: "top bottom", end: "top top", scrub: true },
      });
    });
    gsap.to("[data-hero-copy]", { autoAlpha: 0, y: -60, ease: "none", scrollTrigger: { trigger: sections[0], start: "top top", end: "+=45%", scrub: true } });

    return () => {
      trigger.kill();
      gsap.ticker.remove(paint);
      window.removeEventListener("pointermove", onMove);
      delete el.dataset.motion;
    };
  });

  // The canvas is rebuilt when a hidden page returns, so show the still art again until then.
  useEffect(() => () => setReady(false), []);

  return (
    <div ref={root} data-live={live} className="stage relative isolate">
      <div className="pointer-events-none absolute inset-0 z-0">
        <div ref={backdrop} className="sticky top-0 h-lvh overflow-hidden">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <path ref={(n) => void (waves.current[1] = n)} opacity="0.45" />
            <path ref={(n) => void (waves.current[0] = n)} />
          </svg>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="sticky top-0 h-svh">
          {mounted && (
            <div className="size-full transition-opacity duration-500" style={{ opacity: ready ? 1 : 0 }}>
              <HomeStage state={state} active={active} narrow={narrow} onReady={markReady} />
            </div>
          )}
        </div>
      </div>

      <Hero />
      <Benefits />
      <LineUp />
      {products.map((p) => (
        <FlavourPanel key={p.slug} product={p} />
      ))}
    </div>
  );
}

function Hero() {
  return (
    <section data-stage className="stage-bg relative h-[175svh] motion-reduce:h-svh bg-cream" aria-label="Introduction">
      <div className="sticky top-0 z-[5] h-svh overflow-hidden">
        <div className="absolute inset-x-0 top-[13.5svh] px-3 text-center compact:top-[5.25rem] md:top-[12svh] short:top-[4.5rem]">
          <h1 className="display text-grape">
            <span className="hidden whitespace-nowrap text-[min(10.7vw,23svh)] md:block short:text-[17svh]">
              <span className="block">Soda that</span> <span className="block">loves your gut.</span>
            </span>
            <span aria-hidden className="block whitespace-nowrap text-[min(16.8vw,9.6svh)] md:hidden">
              <span className="block">Soda that</span>
              <span className="block">loves</span>
              <span className="block">your gut.</span>
            </span>
          </h1>
        </div>
        <div className="stage-static">
          <Image src="/images/campaign/trio.webp" alt="Strawberry Hibiscus, Mango Passion and Blueberry Lime cans" width={1700} height={1345} priority sizes="(min-width: 768px) 60vw, 110vw" className="absolute bottom-[27svh] left-1/2 h-[35svh] w-auto max-w-none -translate-x-1/2 object-contain md:bottom-[6svh] md:h-[52svh]" />
          <svg aria-hidden viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[34svh] w-full md:h-[27svh]">
            <path fill="#7025CB" d="M0 300V52c160-52 320-46 520-14s300 44 480 10 300-40 440 0v252z" />
          </svg>
        </div>
      </div>
      <div className="relative z-20 -mt-[100svh] h-svh [position:sticky] top-0">
        <div data-hero-copy className="shell absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 pb-6 text-center compact:gap-3 compact:pb-4 text-cream md:flex-row md:items-end md:justify-between md:pb-10 md:text-left">
          <p className="max-w-[22rem] text-lg leading-snug font-medium text-balance compact:text-base md:text-xl short:text-base">Big flavour. Feel-good vibes. A refreshing new way to enjoy soda.</p>
          <div className="flex items-center justify-center gap-2 max-md:[&_.btn]:min-h-12 max-md:[&_.btn]:px-4 max-md:[&_.btn]:text-[0.875rem] max-[350px]:[&_.btn]:px-2.5 max-[350px]:[&_.btn]:text-[0.75rem] md:gap-3 short:[&_.btn]:min-h-11">
            <Magnetic>
              <Link href="/shop" className="btn btn-cream">
                Shop the flavours
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/our-story" className="btn btn-line [--fill-ink:var(--color-plum)] [--fill:var(--color-bubble)]">
                Discover YOLIPOP
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <section data-stage className="stage-bg relative flex min-h-[120svh] motion-reduce:min-h-0 items-center bg-grape py-28 text-cream">
      <div className="shell relative z-20">
        <Headline lines={["Feel good.", "Sip better."]} className="display-lg" />
        <Reveal stagger={0.09} className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:mt-16 md:max-w-[min(38rem,56vw)]">
          {benefits.map((b) => (
            <div key={b.title} className="group flex items-start gap-4">
              <span className="blob grid size-[4.5rem] shrink-0 place-items-center bg-cream p-3.5 transition-[border-radius,rotate] duration-700 ease-pop group-hover:rotate-12 group-hover:rounded-[42%_58%_56%_44%/55%_43%_57%_45%]">
                <BenefitIcon name={b.icon} />
              </span>
              <div>
                <h3 className="title text-2xl">{b.title}</h3>
                <p className="mt-1.5 leading-snug text-cream/90">{b.copy}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function LineUp() {
  return (
    <section id="flavours" data-stage className="stage-bg relative min-h-[125svh] motion-reduce:min-h-svh bg-cream">
      <div className="sticky top-0 z-[5] h-svh overflow-hidden pt-[15svh] text-center md:pt-[11svh]">
        <Headline lines={["Find your", "happy flavour."]} className="display-lg px-4 text-plum max-md:text-[12vw]" />
        <div className="stage-static absolute inset-x-0 bottom-[7svh] flex justify-center gap-[5vw]">
          {products.map((p) => (
            <Image key={p.slug} src={cutout(p).src} alt="" width={528} height={1400} sizes="20vw" className="h-auto w-[25vw] md:h-[52svh] md:w-auto" />
          ))}
        </div>
      </div>
    </section>
  );
}

function FlavourPanel({ product }: { product: (typeof products)[number] }) {
  const { flavour } = product;
  const view = useUI((s) => s.view);
  return (
    <article data-stage className="stage-bg relative h-[165svh] motion-reduce:h-svh" style={{ background: flavour.bg, color: flavour.ink }} aria-labelledby={`f-${flavour.key}`}>
      <div className="sticky top-0 z-[5] h-svh overflow-hidden">
        <div data-name aria-hidden className="display absolute inset-x-0 top-[12svh] flex flex-col text-[min(15vw,10svh)] text-cream md:inset-y-0 md:top-0 md:justify-center md:gap-[1vw] md:text-[min(14.6vw,31svh)] short:justify-start short:pt-[5svh] short:text-[25svh]">
          <span className="block pl-[3vw] text-left">{flavour.lines[0]}</span>
          <span className="block pr-[3vw] text-right">{flavour.lines[1]}</span>
        </div>
        <Image src={cutout(product).src} alt={cutout(product).alt} width={528} height={1400} sizes="(min-width: 768px) 30vw, 40vw" className="stage-static absolute top-[14svh] left-1/2 h-[42svh] w-auto -translate-x-1/2 md:top-[13svh] md:h-[74svh]" />
      </div>
      <div className="sticky top-0 z-20 -mt-[100svh] flex h-svh items-end">
        <div className="shell pb-4 md:pb-10">
          <div className="flex flex-col gap-4 rounded-[2rem] bg-cream p-5 compact:gap-2.5 compact:p-4 md:flex-row md:items-end md:justify-between md:rounded-none md:bg-transparent md:p-0">
            <div className="md:max-w-[19rem] lg:max-w-[21rem]">
              <h3 id={`f-${flavour.key}`} className="title text-[1.75rem] md:text-3xl lg:text-4xl">
                {product.name}
              </h3>
              <p className="label mt-1.5">{flavour.mood}</p>
              <p className="mt-2 leading-snug compact:hidden md:mt-3 md:text-lg short:hidden">{flavour.line}</p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <p className="flex items-baseline gap-2">
                <span className="title text-3xl tabular-nums md:text-5xl">{formatPrice(product.packs[0].price)}</span>
                <span className="text-sm">demo price, per can</span>
              </p>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <AddToCart slug={product.slug} name={product.name} className="max-md:flex-1 max-md:px-3 short:min-h-11" />
                <Link href={`/products/${product.slug}`} className="btn btn-cream max-md:flex-1 max-md:bg-lilac-tint max-md:px-3 short:min-h-11">
                  View product <ArrowRight size={17} strokeWidth={3} aria-hidden />
                </Link>
                <button type="button" onClick={() => view(product.slug)} aria-label={`Quick view: ${product.name}`} className="grid size-14 place-items-center rounded-full bg-plum text-cream transition-transform short:size-11 duration-300 ease-pop hover:scale-110 max-md:hidden">
                  <Eye size={21} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
