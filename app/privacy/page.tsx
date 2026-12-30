import type { Metadata } from "next";
import { LegalPage } from "@/components/pages/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <LegalPage
      title={["Privacy policy."]}
      sections={[
        { title: "What this preview site stores", copy: "Your cart is kept in your own browser's local storage so it's still there when you come back. Clearing your browser data removes it." },
        { title: "Forms", copy: "The newsletter, contact, account and checkout forms are demonstrations. What you type is checked in your browser and is not sent or saved." },
        { title: "Before launch", copy: "This page needs the final details of who runs the store, what customer data is collected, why, how long it is kept and how to ask for it to be deleted." },
      ]}
    />
  );
}
