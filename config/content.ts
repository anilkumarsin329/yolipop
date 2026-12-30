import type { FlavourKey } from "./flavours";

/**
 * Sample reviews. They are labelled as samples wherever they render.
 * Replace with real customer reviews and set `isDemo` to false.
 */
export const reviews = {
  isDemo: true,
  items: [
    { quote: "Strawberry Hibiscus has replaced my 4pm iced coffee. I'm as surprised as you are.", name: "Sample customer", flavour: "strawberry" },
    { quote: "Mango Passion straight from the freezer drawer. That's it. That's the review.", name: "Sample customer", flavour: "mango" },
    { quote: "Bought it for the can. Stayed for the lime.", name: "Sample customer", flavour: "blueberry" },
    { quote: "My flatmate has started labelling them. We've reached that stage.", name: "Sample customer", flavour: "strawberry" },
    { quote: "Fizzy, grown-up, not trying too hard. Blueberry Lime is the one.", name: "Sample customer", flavour: "blueberry" },
  ],
} satisfies { isDemo: boolean; items: { quote: string; name: string; flavour: FlavourKey }[] };

export const benefits = [
  { title: "Prebiotic Fiber", copy: "Part of the idea from the very first sketch.", icon: "fiber" },
  { title: "Low Sugar", copy: "Flavour takes the lead. Sugar takes a back seat.", icon: "sugar" },
  { title: "Gut Friendly", copy: "Made with your middle in mind.", icon: "gut" },
  { title: "Refreshing Flavours", copy: "Real fruit character and serious fizz.", icon: "fizz" },
] as const;

/** Shown wherever nutrition would appear, until the formulation is verified. */
export const nutritionNotice =
  "The full ingredient list and nutrition panel will appear here once the final formulation has been verified.";
