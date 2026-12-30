import { Headline } from "@/components/motion/Headline";

export function LegalPage({ title, sections }: { title: string[]; sections: { title: string; copy: string }[] }) {
  return (
    <div className="shell pt-32 pb-44 md:pt-40 md:pb-64">
      <Headline as="h1" immediate lines={title} className="display-md text-grape" />
      <p className="label mt-6 inline-block rounded-full bg-mango px-4 py-2">Draft text. Have it reviewed by a lawyer before launch.</p>
      <div className="mt-10 max-w-[65ch] space-y-9">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="title text-2xl">{s.title}</h2>
            <p className="mt-2 text-lg">{s.copy}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
