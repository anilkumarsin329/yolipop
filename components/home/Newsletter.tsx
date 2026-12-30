"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { isEmail } from "@/lib/forms";
import { Bubbles } from "@/components/ui/Bubbles";
import { Wave } from "@/components/ui/Wave";
import { Headline } from "@/components/motion/Headline";
import { Parallax } from "@/components/motion/Parallax";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  return (
    <section className="relative overflow-x-clip bg-bubble pt-14 pb-40 md:pt-20 md:pb-60">
      <Wave color="#FF75B7" className="absolute inset-x-0 bottom-full z-10 translate-y-px" />
      <Bubbles count={16} rise="-90vh" />
      <div className="shell relative grid items-center gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <Headline lines={["Good things", "are bubbling."]} className="display-lg max-md:text-[12.4vw]" />
          <p className="mt-6 max-w-md text-lg md:text-xl">New flavours, first dibs and the occasional very good pun. Straight to your inbox.</p>
          <MotionConfig reducedMotion="user">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div key="done" role="status" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="mt-8 inline-block rounded-[2rem] bg-cream px-8 py-6">
                  <p className="title text-3xl">Pop! That looks right.</p>
                  <p className="mt-1">This is a demo form, so nothing was sent or saved.</p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mt-8 max-w-xl"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!isEmail(email)) return setError(email.trim() ? "That email doesn't look right. Check for a typo." : "Enter your email address first.");
                    setError("");
                    setDone(true);
                  }}
                >
                  <div className="flex flex-col gap-2 rounded-[2rem] sm:flex-row sm:rounded-full sm:bg-cream sm:p-2">
                    <label className="sr-only" htmlFor="newsletter-email">
                      Email address
                    </label>
                    <input id="newsletter-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby="newsletter-error" className="min-h-14 min-w-0 flex-1 rounded-full bg-cream px-6 text-lg placeholder:text-plum/65" />
                    <button className="btn btn-grape [--fill:var(--color-mango)]">Subscribe</button>
                  </div>
                  <p id="newsletter-error" role="alert" className="label mt-3 min-h-6 sm:pl-6">
                    {error}
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </MotionConfig>
        </div>
        <Parallax amount={9} rotate={5} className="max-md:hidden md:col-span-4">
          <Image src="/images/products/mango-passion-angle.webp" alt="" width={1200} height={1200} sizes="42vw" className="w-[150%] max-w-none -translate-x-[18%]" />
        </Parallax>
      </div>
    </section>
  );
}
