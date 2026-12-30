"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/motion";
import { Headline } from "@/components/motion/Headline";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";

/** Headline first, then a small window opens until the picture fills the screen. */
export function StoryZoom() {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, (root) => {
    const wide = window.innerWidth > window.innerHeight;
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.querySelector("[data-zoom]"), start: "top top", end: "bottom bottom", scrub: true } });
    tl.fromTo("[data-window]", { clipPath: wide ? "inset(57% 31% 7% 31% round 48px)" : "inset(50% 10% 14% 10% round 36px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.62, ease: "power2.inOut" }, 0)
      .fromTo("[data-window] img", { scale: 1.35 }, { scale: 1, duration: 0.75 }, 0)
      .to("[data-line='0']", { xPercent: -28, duration: 0.6 }, 0)
      .to("[data-line='1']", { xPercent: 28, duration: 0.6 }, 0)
      .from("[data-caption] > *", { y: 70, autoAlpha: 0, stagger: 0.06, duration: 0.16 }, 0.62);
  });

  return (
    <section ref={ref} className="relative overflow-x-clip bg-cream">
      <div data-zoom className="relative motion-safe:h-[270svh]">
        <div className="relative flex min-h-svh flex-col overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-svh">
          <h2 className="display px-4 pt-[15svh] text-center text-[min(13.4vw,20svh)] md:text-[min(12vw,20svh)] text-grape md:pt-[13svh]">
            <span data-line="0" className="block">
              Not just
            </span>{" "}
            <span data-line="1" className="block md:whitespace-nowrap">
              another soda.
            </span>
          </h2>
          <div data-window className="motion-safe:absolute motion-safe:inset-0 motion-reduce:relative motion-reduce:mt-10 motion-reduce:h-[90svh]">
            <Image src="/images/campaign/podium.webp" alt="All three YOLIPOP cans on coloured podiums, surrounded by fruit" fill sizes="100vw" className="object-cover object-bottom portrait:hidden" />
            <Image src="/images/campaign/podium-tall.webp" alt="All three YOLIPOP cans on coloured podiums" fill sizes="100vw" className="object-cover object-center landscape:hidden" />
            <div data-caption className="absolute inset-x-0 top-[12svh] px-5 motion-reduce:top-8 md:top-[8svh] text-center text-plum">
              <p className="title text-[clamp(1.9rem,4.2vw,4.25rem)] text-balance">We kept the fizz. We kept the fun.</p>
              <p className="mx-auto mt-3 max-w-[34rem] compact:hidden short:hidden text-lg text-balance md:text-xl">Then we asked what a soda could be if it cared how you felt afterwards.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="shell grid items-center gap-y-20 py-24 md:grid-cols-12 md:py-40">
        <div className="relative md:col-span-6">
          <div className="overflow-hidden rounded-[2.5rem]">
            <Parallax amount={6} className="-my-[8%]">
              <Image src="/images/campaign/tumble.webp" alt="Strawberry Hibiscus and Mango Passion cans tumbling with fruit" width={1200} height={1200} sizes="(min-width: 768px) 50vw, 92vw" className="w-full" />
            </Parallax>
          </div>
          <Parallax amount={34} rotate={7} className="absolute -right-6 -bottom-16 w-[38%] md:-right-24">
            <Image src="/images/campaign/fruit-passion.webp" alt="" width={640} height={640} sizes="20vw" />
          </Parallax>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <Headline as="h3" lines={["Flavour", "goes first."]} className="display-md" />
          <Reveal className="mt-6 flex flex-col gap-5 text-lg md:text-xl" y={30}>
            <p>Every YOLIPOP starts with two fruits that have no business getting on this well. Strawberry with hibiscus. Mango with passion fruit. Blueberry with lime.</p>
            <p>Then come the bubbles, and the prebiotic idea that started it all. No lectures. Just a very good soda with your gut in mind.</p>
            <Link href="/our-story" className="btn btn-plum mt-2 self-start">
              Read our story
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
