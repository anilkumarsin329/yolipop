import Image from "next/image";
import { site } from "@/config/site";
import { Headline } from "@/components/motion/Headline";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { Wave } from "@/components/ui/Wave";
import { cn } from "@/lib/utils";

const tiles = [
  { src: "flatlay", alt: "Three cans in a row on bright yellow with long shadows", span: "md:col-span-2 md:row-span-2 md:aspect-auto" },
  { src: "macro", alt: "Close-up of a purple can's lid and pull tab", span: "" },
  { src: "splash", alt: "Blueberry Lime can floating among limes and blueberries", span: "" },
  { src: "crowd", alt: "A crowd of pink, yellow and purple cans seen from above", span: "md:col-start-3" },
  { src: "sunlit", alt: "Blueberry Lime can in low evening sun", span: "" },
  { src: "tumble", alt: "Pink and yellow cans tumbling with fruit", span: "md:col-start-5 md:row-start-1 md:col-span-2 md:row-span-2 md:aspect-auto" },
];

export function Instagram() {
  return (
    <section className="relative bg-mango-tint pt-16 pb-28 md:pt-24 md:pb-44">
      <Wave color="#FFF0C9" className="absolute inset-x-0 bottom-full translate-y-px" />
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Headline lines={["Join the", "YOLIPOP vibe."]} className="display-lg max-md:text-[12.4vw]" />
          <Magnetic>
            <a href={site.instagramUrl} target="_blank" rel="noreferrer" className="btn btn-plum">
              <InstagramIcon size={19} /> Follow on Instagram
            </a>
          </Magnetic>
        </div>
        <Reveal stagger={0.07} className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-6 md:gap-4">
          {tiles.map((t) => (
            <a key={t.src} href={site.instagramUrl} target="_blank" rel="noreferrer" aria-label={`${t.alt}. Opens Instagram`} className={cn("group relative aspect-square overflow-hidden rounded-3xl transition-[border-radius] duration-700 ease-out-expo hover:rounded-[38%] md:rounded-[2rem]", t.span)}>
              <Image src={`/images/campaign/${t.src}.webp`} alt="" fill sizes="(min-width: 768px) 50vw, 48vw" className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-14 scale-50 place-items-center rounded-full bg-cream text-plum opacity-0 transition duration-400 ease-pop group-hover:scale-100 group-hover:opacity-100">
                  <InstagramIcon />
                </span>
              </span>
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
