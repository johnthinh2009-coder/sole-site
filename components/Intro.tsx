import type { ImageAsset } from "@/lib/content";
import { tearClipLeft, tearClipRight, tearFibreLeft, tearFibreRight } from "@/lib/tear";
import { IntroController } from "@/components/IntroController";

/**
 * Decides, before anything is painted, whether the intro plays: once per
 * session, and never with reduced motion. Without JavaScript the overlay
 * simply stays hidden and the hero is there.
 */
const DECIDE = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem("sole.intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="done";return}sessionStorage.setItem("sole.intro","1")}catch(e){d.dataset.intro="done";return}d.dataset.intro="play"})()`;

function Half({ side, bean }: { side: "l" | "r"; bean: ImageAsset }) {
  const srcSet = (ext: string) => bean.widths.map((w) => `${bean.file}-${w}.${ext} ${w}w`).join(", ");
  return (
    <div className={`intro-half intro-half--${side}`}>
      <div className="intro-wall" />
      <picture className="intro-bean">
        <source type="image/avif" srcSet={srcSet("avif")} sizes="(max-width: 767px) 92vw, 760px" />
        <source type="image/webp" srcSet={srcSet("webp")} sizes="(max-width: 767px) 92vw, 760px" />
        <img src={`${bean.file}-${bean.widths[1] ?? bean.widths[0]}.webp`} width={bean.width} height={bean.height} alt="" decoding="sync" fetchPriority="high" />
      </picture>
      <svg className="intro-fibre" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
        <path d={side === "l" ? tearFibreLeft : tearFibreRight} />
      </svg>
    </div>
  );
}

/**
 * The home intro: a dark burgundy screen with one gold-rimmed coffee bean; a
 * torn-paper line splits it top to bottom and the two halves slide apart, each
 * carrying its half of the bean, to show the hero on ivory paper. It is only
 * an overlay: the hero is fully rendered underneath. ≤ 1.8s, once per session,
 * and any click, scroll or key press skips it.
 */
export function Intro({ bean }: { bean: ImageAsset }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
      <div className="intro" id="intro" aria-hidden="true" data-testid="intro">
        <svg width="0" height="0" className="intro-defs">
          <defs>
            <clipPath id="tear-l" clipPathUnits="objectBoundingBox">
              <path d={tearClipLeft} />
            </clipPath>
            <clipPath id="tear-r" clipPathUnits="objectBoundingBox">
              <path d={tearClipRight} />
            </clipPath>
          </defs>
        </svg>
        <Half side="l" bean={bean} />
        <Half side="r" bean={bean} />
      </div>
      <IntroController />
    </>
  );
}
