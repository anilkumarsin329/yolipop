import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Headline } from "@/components/motion/Headline";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { BenefitIcon } from "@/components/home/BenefitIcon";
import { nutritionNotice } from "@/config/content";

export const metadata: Metadata = { title: "Gut Health", description: "Prebiotics in plain words, and how YOLIPOP thinks about your gut." };

const steps = [
  { title: "You take a sip", copy: "Fruit first, then fizz. This is the part you notice." },
  { title: "Fibre keeps travelling", copy: "Prebiotic fibre isn't broken down like sugar. It carries on to your lower gut." },
  { title: "The locals eat", copy: "The friendly microbes that live there use it as food." },
];

const questions = [
  { q: "What is a prebiotic?", a: "It's food for the helpful microbes already living in your gut. Many prebiotics are types of dietary fibre, and they also occur naturally in foods like onions, garlic, oats and bananas." },
  { q: "Is that the same as a probiotic?", a: "No. Probiotics are live microbes. Prebiotics are what those microbes eat. One is the guest, the other is the snack table." },
  { q: "How much fibre is in a can?", a: nutritionNotice },
  { q: "Will it fix my digestion?", a: "It's a soda, not a treatment. If you have a digestive condition, are pregnant or follow a special diet, check with a doctor or dietitian about what suits you." },
];

export default function GutHealth() {
  return (
    <>
      <section className="relative overflow-hidden bg-lime pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="shell grid items-center gap-10 md:grid-cols-12">
          <div className="relative z-10 md:col-span-8">
            <Headline as="h1" immediate lines={["Trust", "your gut."]} className="display-xl" />
            <p className="mt-6 max-w-lg text-xl md:text-2xl">It&apos;s home to trillions of microbes with opinions. Here&apos;s how prebiotics fit in, minus the lab coat.</p>
          </div>
          <Parallax amount={6} rotate={3} className="mx-auto w-2/3 md:col-span-4 md:w-full">
            <div className="blob blob-spin bg-cream p-[18%]">
              <BenefitIcon name="gut" />
            </div>
          </Parallax>
        </div>
      </section>

      <section className="shell py-24 md:py-40">
        <Headline lines={["A sip's journey."]} className="display-lg max-md:text-[11.6vw] text-grape" />
        <ol className="mt-12 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className={i === 1 ? "md:mt-20" : i === 2 ? "md:mt-40" : ""}>
              <Reveal>
                <span aria-hidden className={`display blob grid size-32 place-items-center text-7xl md:size-44 md:text-8xl ${["bg-bubble", "bg-mango", "bg-lilac"][i]}`}>
                  {i + 1}
                </span>
                <h3 className="title mt-6 text-3xl md:text-4xl">{s.title}</h3>
                <p className="mt-3 max-w-[32ch] text-lg">{s.copy}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-lilac-tint pt-24 pb-44 md:pt-36 md:pb-64">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Headline lines={["Good", "questions."]} className="display-md" />
            <Image src="/images/products/blueberry-lime-angle.webp" alt="Blueberry Lime can" width={1200} height={1200} sizes="(min-width: 768px) 36vw, 70vw" className="mt-6 w-3/4 max-md:hidden" />
          </div>
          <div className="md:col-span-7">
            {questions.map((x) => (
              <details key={x.q} className="group border-b-2 border-plum/15 first:border-t-2">
                <summary className="title flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-2xl [&::-webkit-details-marker]:hidden md:text-3xl">
                  {x.q}
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-plum text-2xl leading-none text-cream transition-transform duration-500 ease-pop group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-[58ch] pb-7 text-lg">{x.a}</p>
              </details>
            ))}
            <Link href="/shop" className="btn btn-grape mt-10">
              Shop the flavours
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
