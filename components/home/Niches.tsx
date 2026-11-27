import Link from "next/link";
import { formatPrice, nicheItems, site } from "@/lib/content";
import { Arch, NICHE } from "@/components/graphic/Arch";
import { Picture } from "@/components/Picture";

/**
 * The menu teaser: four dishes, each in its own lit arch (the niche photos are
 * shot inside the venue's alcoves; the arch mask sits just outside the photo's
 * LED line, which our own light runs along on hover). Phones: a snap scroller.
 */
export function Niches() {
  return (
    <section className="niches" aria-labelledby="niches-title" data-testid="home-niches">
      <div className="container niches-head">
        <p className="caps caps--gold">{site.niches.kicker}</p>
        <h2 id="niches-title" className="h2 niches-title">
          {site.niches.title}
        </h2>
      </div>
      <ul className="niches-row">
        {nicheItems.map((item) => (
          <li key={item.id}>
            <Link href={`/menu/?item=${item.id}`} className="niche arch-host">
              <Arch ratio={NICHE.ratio} inset={NICHE.inset} bottom={NICHE.bottom} run="hover" className="niche-arch">
                {item.tile && <Picture image={item.tile} sizes="(max-width: 899px) 62vw, 22vw" alt={item.tile.alt} />}
              </Arch>
              <span className="niche-name">{item.name}</span>
              <span className="niche-price price">{formatPrice(item.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="container niches-foot">
        <Link href="/menu/" className="arrow-link" data-testid="niches-menu-link">
          {site.niches.link}
        </Link>
      </div>
    </section>
  );
}
