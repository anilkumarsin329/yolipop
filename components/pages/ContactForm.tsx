"use client";

import { useRef, useState } from "react";
import { Field } from "@/components/ui/Field";
import { isEmail } from "@/lib/forms";

const empty = { name: "", email: "", message: "" };
const topics = ["Just saying hi", "Stock YOLIPOP", "Press", "Something else"];

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState(empty);
  const [topic, setTopic] = useState(topics[0]);
  const [errors, setErrors] = useState<Partial<typeof empty>>({});
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div role="status" className="rounded-[2.5rem] bg-cream p-8 md:p-12">
        <p className="title text-4xl">Thanks, that all checks out.</p>
        <p className="mt-3 text-lg">This is a demo form, so your message was not sent or saved.</p>
        <button
          type="button"
          className="btn btn-plum mt-6"
          onClick={() => {
            setV(empty);
            setDone(false);
          }}
        >
          Write another
        </button>
      </div>
    );

  const bind = (name: keyof typeof empty) => ({
    name,
    value: v[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [name]: e.target.value }));
      setErrors((x) => ({ ...x, [name]: undefined }));
    },
  });

  return (
    <form
      ref={form}
      noValidate
      className="grid gap-6 rounded-[2.5rem] bg-cream p-6 md:p-12"
      onSubmit={(e) => {
        e.preventDefault();
        const found: Partial<typeof empty> = {};
        if (!v.name.trim()) found.name = "Enter your name";
        if (!isEmail(v.email)) found.email = "Enter a valid email address";
        if (v.message.trim().length < 10) found.message = "Tell us a little more, at least 10 characters";
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        setDone(true);
      }}
    >
      <fieldset>
        <legend className="label mb-3">What&apos;s it about?</legend>
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <label key={t} className="label flex min-h-11 cursor-pointer items-center rounded-full bg-white px-5 transition-colors hover:bg-mango has-checked:bg-plum has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grape">
              <input type="radio" name="topic" checked={topic === t} onChange={() => setTopic(t)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" autoComplete="name" {...bind("name")} />
        <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
      </div>
      <Field multiline label="Message" {...bind("message")} />
      <button className="btn btn-grape justify-self-start">Send message</button>
    </form>
  );
}
