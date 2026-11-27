import "./home.css";
import { heroStills, image } from "@/lib/content";
import { preloadImage } from "@/lib/preload";
import { Intro } from "@/components/home/Intro";
import { Hero, STAGE } from "@/components/home/Hero";
import { Journey } from "@/components/home/Journey";
import { Signatures } from "@/components/home/Signatures";
import { Niches } from "@/components/home/Niches";
import { Poster } from "@/components/home/Poster";

export default function HomePage() {
  // the first paint: the cup cluster still for this screen (the LCP), then the bean halves the intro opens on
  if (heroStills.phone) preloadImage(heroStills.phone, STAGE.phoneSizes, `(max-width: ${STAGE.phoneMax}px)`);
  if (heroStills.desktop) preloadImage(heroStills.desktop, STAGE.desktopSizes, `(min-width: ${STAGE.phoneMax + 1}px)`);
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
