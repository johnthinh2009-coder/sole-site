import { type ImageAsset } from "@/lib/content";
import { Picture } from "@/components/Picture";
import { venueMedia } from "@/lib/venue-media";

export function PhotoSpace({ slot, image, sizes = "100vw", priority = false }: {
  slot: "home" | "story" | "visit";
  image?: ImageAsset;
  sizes?: string;
  priority?: boolean;
}) {
  const photo = image ?? (slot === "story" ? venueMedia.printedMenu : slot === "visit" ? venueMedia.entrance : undefined);
  return (
    <div className="photo-space" data-photo-slot={slot} aria-hidden={photo ? undefined : true}>
      {photo ? <Picture image={photo} sizes={sizes} priority={priority} /> : (
        <div className="photo-space-plane">
          <span className="photo-space-mullions" />
          <span className="photo-space-counter" />
          <span className="photo-space-daylight" />
          <span className="photo-space-sign"><span className="mark mark-wordmark" />Coffee House &amp; Bar</span>
        </div>
      )}
    </div>
  );
}
