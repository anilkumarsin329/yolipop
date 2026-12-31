import type { Metadata } from "next";
import Image from "next/image";
import { Headline } from "@/components/motion/Headline";
import { ContactForm } from "@/components/pages/ContactForm";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Contact", description: "Questions, stockist enquiries or just a hello. Get in touch with YOLIPOP." };

export default function Contact() {
  return (
    <div className="relative overflow-hidden bg-mango pt-32 pb-44 md:pt-40 md:pb-64">
      <div className="shell relative grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Headline as="h1" immediate lines={["Say", "hello."]} className="display-xl" />
          <p className="mt-6 max-w-sm text-xl">Questions, stockist chats, flavour requests we can neither confirm nor deny.</p>
          <p className="title mt-8 text-2xl">{site.contactEmail}</p>
          <p className="text-sm">Placeholder address, update before launch</p>
          <Image src="/images/products/mango-passion-angle.webp" alt="Mango Passion can" width={1200} height={1200} sizes="30vw" className="mt-4 -ml-10 w-[26rem] max-lg:hidden" />
        </div>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
