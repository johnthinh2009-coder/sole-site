import { type ImageAsset, moments, site } from "@/lib/content";
import { tearLeft, tearRight, tearWindow } from "@/lib/tear";
import { TearLip } from "@/components/graphic/TearLip";
import { JourneyMotion } from "@/components/home/JourneyMotion";

/** desktop: the landscape scene, full-bleed; phones: the portrait one */
function Scene({ land, port, first }: { land: ImageAsset; port: ImageAsset; first: boolean }) {
  const set = (img: ImageAsset, ext: string) => img.widths.map((w) => `${img.file}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture className="moment-pic">
      <source media="(min-width: 900px)" type="image/avif" srcSet={set(land, "avif")} sizes="100vw" />
      <source media="(min-width: 900px)" type="image/webp" srcSet={set(land, "webp")} sizes="100vw" />
      <source type="image/avif" srcSet={set(port, "avif")} sizes="100vw" />
      <source type="image/webp" srcSet={set(port, "webp")} sizes="100vw" />
      <img
        src={`${port.file}-${port.widths[1]}.webp`}
        width={port.width}
        height={port.height}
        alt={land.alt}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "low" : undefined}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
}

/** the photo with its own bottom-left shade (so the shade travels with each half) */
function Shot(props: { land: ImageAsset; port: ImageAsset; first: boolean }) {
  return (
    <>
      <Scene {...props} />
      <span className="moment-shade" />
    </>
  );
}

/**
 * From first coffee to last cocktail: four moments of the day, full-bleed.
 * Desktop: a pinned scroll section (~4 screens); between moments the current
 * photo tears open from the centre along the torn-paper line, the paper's core
 * showing on both lips, and the next moment shows through (scrubbed by the
 * scroll). A rail of four ◆ on a hairline marks where you are.
 * Phones: stacked full-screen panels; each one's ivory page tears open onto the
 * photo as it comes into view (a CSS clip-path animation, no per-frame script).
 */
export function Journey() {
  const last = moments.length - 1;
  return (
    <section className="journey" id="journey" aria-label={site.journey.title} data-testid="journey">
      <div className="journey-pin">
        {moments.map((moment, i) => (
          <article key={moment.key} className="moment" data-k={i} style={{ zIndex: moments.length - i }} data-testid={`moment-${moment.key}`}>
            {/* phones (and the last moment on desktop): the whole photo, opening through the torn window */}
            <div className="moment-full" style={{ clipPath: tearWindow }}>
              <Shot land={moment.land} port={moment.port} first={i === 0} />
            </div>
            <TearLip side="l" className="moment-lip moment-lip--l" />
            <TearLip side="r" className="moment-lip moment-lip--r" />
            {/* desktop: the photo in two halves that part along the tear */}
            {i < last && (
              <>
                <div className="moment-half moment-half--l" style={{ clipPath: tearLeft }}>
                  <Shot land={moment.land} port={moment.port} first={i === 0} />
                </div>
                <div className="moment-half moment-half--r" style={{ clipPath: tearRight }}>
                  <Shot land={moment.land} port={moment.port} first={i === 0} />
                </div>
              </>
            )}
            <div className="moment-label">
              <h2 className="moment-kicker" data-testid="moment-label">
                {moment.label}
              </h2>
              <p className="moment-line">{moment.line}</p>
            </div>
          </article>
        ))}
        <ol className="journey-rail" aria-hidden="true">
          {moments.map((moment, i) => (
            <li key={moment.key} data-k={i} />
          ))}
        </ol>
      </div>
      <JourneyMotion />
    </section>
  );
}
