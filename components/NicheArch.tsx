import { type MenuItem, formatPrice } from "@/lib/content";
import { Arch, NICHE } from "@/components/graphic/Arch";
import { Diamond } from "@/components/graphic/Kit";
import { Picture } from "@/components/Picture";

/**
 * A dish in its niche: the niche photo masked to the arch (its own LED line
 * under ours), or, without a photo, an empty lit arch with the name in
 * Cormorant and the price beneath: intentional, not missing.
 */
export function NicheArch({ item, sizes, eager = false }: { item: MenuItem; sizes: string; eager?: boolean }) {
  return (
    <Arch ratio={NICHE.ratio} inset={NICHE.inset} bottom={NICHE.bottom} lit={!item.tile} run="hover" className={`nt-arch ${item.tile ? "" : "nt-arch--type"}`.trim()}>
      {item.tile ? (
        <Picture image={item.tile} sizes={sizes} alt="" eager={eager} />
      ) : (
        <span className="nt-type" aria-hidden="true">
          <span className="nt-type-name">{item.name}</span>
          <Diamond width={70} />
          <span className="nt-type-price price">{formatPrice(item.price)}</span>
        </span>
      )}
    </Arch>
  );
}

