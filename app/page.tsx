import "./home.css";
import { cupStill, image } from "@/lib/content";
import { preloadImage } from "@/lib/preload";
import { Intro } from "@/components/home/Intro";
import { CUP_SIZES, Hero } from "@/components/home/Hero";
import { Journey } from "@/components/home/Journey";
import { Signatures } from "@/components/home/Signatures";
import { Niches } from "@/components/home/Niches";
import { Poster } from "@/components/home/Poster";

export default function HomePage() {
  // the first paint: the cup still (the LCP), then the bean halves the intro opens on
  if (cupStill) preloadImage(cupStill, CUP_SIZES);
  preloadImage(image("bean-l"), "(max-width: 1023px) 46vw, 40vw");
  preloadImage(image("bean-r"), "(max-width: 1023px) 46vw, 40vw");

  return (
    <main className="home">
      <Intro />
      <Hero />
      <Journey />
      <Signatures />
      <Niches />
      <Poster />
    </main>
  );
}
