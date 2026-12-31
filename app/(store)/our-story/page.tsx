import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Headline } from "@/components/motion/Headline";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { Bubbles } from "@/components/ui/Bubbles";
import { Wave } from "@/components/ui/Wave";

export const metadata: Metadata = { title: "Our Story", description: "Why YOLIPOP exists: big flavour, happy fizz and a soda made with your gut in mind." };

const beliefs = [
  { title: "Flavour is not optional.", copy: "If it doesn't make you go back for a second sip, it doesn't go in a can.", bg: "bg-mango", image: "fruit-mango" },
  { title: "Joy counts.", copy: "Drinks are for picnics, late trains and bad karaoke. We design for those moments.", bg: "bg-bubble", image: "fruit-hibiscus" },
  { title: "Say it straight.", copy: "We publish what's in the can when it's verified, and we don't dress soda up as medicine.", bg: "bg-lime", image: "fruit-lime" },
];

export default function OurStory() {
  return (
    <>
      <section className="relative overflow-hidden bg-bubble pt-32 md:pt-40">
        <Bubbles count={14} />
        <div className="shell relative">
          <Headline as="h1" immediate lines={["Born to", "be bubbly."]} className="display-xl" />
          <p className="mt-6 max-w-xl text-xl md:text-2xl">YOLIPOP started with a small complaint: why does the fun drink never love you back?</p>
        </div>
        <Parallax amount={5} className="relative mx-auto mt-4 -mb-[6%] w-[118%] max-w-6xl -translate-x-[7%] sm:w-full sm:translate-x-0">
          <Image src="/images/campaign/trio.webp" alt="The three YOLIPOP cans side by side" width={1700} height={1345} priority sizes="(min-width: 1152px) 1152px, 110vw" className="w-full" />
        </Parallax>
        <Wave color="#FFF8F0" className="absolute inset-x-0 bottom-0 translate-y-px" />
      </section>

      <section className="shell grid gap-10 py-24 md:grid-cols-12 md:py-40">
        <Headline lines={["The short", "version."]} className="display-md text-grape md:col-span-5" />
        <Reveal className="flex flex-col gap-6 text-xl md:col-span-6 md:col-start-7 md:text-2xl">
          <p>We grew up on soda. The hiss, the cold can, the first sip that makes your eyes water a bit. We never wanted to give that up.</p>
          <p>So we kept every good part and built a new one around a prebiotic idea. Real fruit pairings. Proper bubbles. A can you&apos;d happily leave on the table.</p>
          <p className="title text-3xl text-grape md:text-4xl">Good vibes. Happy guts. That&apos;s the whole plan.</p>
        </Reveal>
      </section>

      <section className="overflow-hidden rounded-t-[3rem] bg-grape text-cream md:rounded-t-[5rem]">
        <div className="shell py-24 md:py-36">
          <Headline lines={["Three things", "we won't budge on."]} className="display-lg max-md:text-[11.4vw]" />
          <div className="mt-14 flex flex-col gap-5 md:mt-24 md:gap-8">
            {beliefs.map((b, i) => (
              <Reveal key={b.title} y={80} className={`${b.bg} relative overflow-hidden rounded-[2.5rem] p-8 text-plum md:p-14 ${i === 1 ? "md:ml-[12%]" : i === 2 ? "md:ml-[24%]" : "md:mr-[24%]"} ${i === 1 ? "md:mr-[12%]" : ""}`}>
                <h3 className="title relative z-10 max-w-[11ch] text-4xl md:text-6xl">{b.title}</h3>
                <p className="relative z-10 mt-4 max-w-[34ch] pr-20 text-lg md:pr-0 md:text-xl">{b.copy}</p>
                <Parallax amount={14} rotate={10} className="absolute -right-10 -bottom-12 w-44 md:right-4 md:-bottom-8 md:w-80">
                  <Image src={`/images/campaign/${b.image}.webp`} alt="" width={640} height={640} sizes="320px" />
                </Parallax>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-grape pb-44 text-center text-cream md:pb-60">
        <div className="shell flex flex-col items-center gap-8">
          <Headline lines={["Enough talking."]} className="display-md" />
          <Link href="/shop" className="btn btn-cream">
            Shop the flavours
          </Link>
        </div>
      </section>
    </>
  );
}
