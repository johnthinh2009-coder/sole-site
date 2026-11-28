import { type MenuItem, formatPrice } from "@/lib/content";
import { Arch, NICHE } from "@/components/graphic/Arch";
import { Picture } from "@/components/Picture";

/**
 * A dish's picture: the niche photo cropped to its arch (the LED line ready to
 * run on hover), or, without a photo, a clean typographic card on ivory with
 * the name in the condensed type and the price: intentional, not missing.
 */
export function NicheArch({ item, sizes, eager = false }: { item: MenuItem; sizes: string; eager?: boolean }) {
  if (!item.tile) {
    return (
      <span className="nt-arch nt-arch--type" style={{ ["--ratio" as string]: `${NICHE.ratio}` }}>
        <span className="nt-type" aria-hidden="true">
          <span className="nt-type-tab">{item.tabLabel}</span>
          <span className="nt-type-name">{item.name}</span>
          <span className="nt-type-price price">{formatPrice(item.price)}</span>
        </span>
      </span>
    );
  }
  return (
    <Arch ratio={NICHE.ratio} inset={NICHE.inset} bottom={NICHE.bottom} run="hover" className="nt-arch">
      <Picture image={item.tile} sizes={sizes} alt="" eager={eager} />
    </Arch>
  );
}
