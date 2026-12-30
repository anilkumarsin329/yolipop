import type { Metadata } from "next";
import { LegalPage } from "@/components/pages/LegalPage";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function Page() {
  return (
    <LegalPage
      title={["Terms and", "conditions."]}
      sections={[
        { title: "Preview store", copy: "This site is a design preview. Products can't be bought yet, and prices, pack sizes and delivery rules are placeholders." },
        { title: "Product information", copy: "Ingredient and nutrition details will be published once the final formulation has been verified. Nothing on this site is medical advice." },
        { title: "Before launch", copy: "This page needs the final terms for orders, payment, delivery, returns and liability." },
      ]}
    />
  );
}
