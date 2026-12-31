"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Bubbles } from "@/components/ui/Bubbles";
import { Field } from "@/components/ui/Field";
import { demoLogin } from "@/config/admin";
import { isEmail } from "@/lib/forms";
import { useAdmin } from "@/store/admin";
import { useHydrated } from "@/store/cart";

export function Login() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { signedIn, signIn } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  useEffect(() => {
    if (hydrated && signedIn) router.replace("/admin");
  }, [hydrated, signedIn, router]);

  return (
    <main id="main" className="grid min-h-svh bg-cream lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Image src="/images/logo.webp" alt="YOLIPOP" width={760} height={250} priority sizes="150px" className="w-32" />
          <Link href="/" className="label flex min-h-11 items-center gap-2 hover:text-grape">
            <ArrowLeft size={18} strokeWidth={2.6} aria-hidden /> Back to shop
          </Link>
        </div>
        <div className="m-auto w-full max-w-md py-10">
          <h1 className="title text-5xl md:text-6xl">Admin login</h1>
          <form
            noValidate
            className="mt-8 flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              const found: typeof errors = {};
              if (!isEmail(email)) found.email = "Enter a valid email address";
              if (!password) found.password = "Enter your password";
              if (!found.email && !found.password && (email.trim().toLowerCase() !== demoLogin.email || password !== demoLogin.password)) found.form = "That email and password don't match. Use the demo login below.";
              setErrors(found);
              if (Object.keys(found).length) {
                const name = found.email ? "email" : "password";
                return e.currentTarget.querySelector<HTMLInputElement>(`[name="${name}"]`)?.focus();
              }
              signIn();
            }}
          >
            <Field label="Email" name="email" type="email" autoComplete="off" value={email} error={errors.email} onChange={(e: { target: { value: string } }) => setEmail(e.target.value)} />
            <div className="relative">
              <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete="off" value={password} error={errors.password} onChange={(e: { target: { value: string } }) => setPassword(e.target.value)} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute top-[2.15rem] right-2 grid size-11 place-items-center rounded-full hover:bg-lilac-tint">
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <p role="alert" className="label text-[#b0123f] empty:hidden">
              {errors.form}
            </p>
            <button className="btn btn-grape w-full">Log in</button>
          </form>
          <div className="mt-8 rounded-3xl bg-mango p-5">
            <p>
              <strong className="label">Demo login.</strong> This preview has no real security, so don&apos;t type a password you use anywhere else.
            </p>
            <button
              type="button"
              className="label mt-3 min-h-11 rounded-full bg-plum px-5 text-cream transition-colors hover:bg-grape"
              onClick={() => {
                setEmail(demoLogin.email);
                setPassword(demoLogin.password);
                setErrors({});
              }}
            >
              Fill in the demo login
            </button>
          </div>
        </div>
      </div>
      <div className="relative m-3 hidden overflow-hidden rounded-[2.5rem] bg-grape lg:block">
        <Bubbles count={16} />
        <p className="display relative p-12 text-[clamp(3rem,5.6vw,6.5rem)] text-cream">
          Keep the
          <br />
          fizz flowing.
        </p>
        <Image src="/images/campaign/trio.webp" alt="" width={1700} height={1345} priority sizes="55vw" className="absolute inset-x-0 -bottom-[12%] mx-auto w-[92%]" />
      </div>
    </main>
  );
}
