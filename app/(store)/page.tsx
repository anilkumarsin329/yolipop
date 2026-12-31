import { Experience } from "@/components/home/Experience";
import { Ingredients } from "@/components/home/Ingredients";
import { Instagram } from "@/components/home/Instagram";
import { Newsletter } from "@/components/home/Newsletter";
import { Reviews } from "@/components/home/Reviews";
import { Showcase } from "@/components/home/Showcase";
import { StoryZoom } from "@/components/home/StoryZoom";

export default function Home() {
  return (
    <>
      <Experience />
      <StoryZoom />
      <Ingredients />
      <Showcase />
      <Reviews />
      <Instagram />
      <Newsletter />
    </>
  );
}
