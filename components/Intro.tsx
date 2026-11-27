import type { ImageAsset } from "@/lib/content";
import { tearClipLeft, tearClipRight, tearFibreLeft, tearFibreRight } from "@/lib/tear";

/** How long the overlay stays before it is taken away for good (the CSS has finished by then). */
export const INTRO_MS = 1700;

/**
 * Runs before anything is painted. It decides whether the intro plays (once
 * per session, never with reduced motion) and ends it: when its time is up,
 * or at once on any click, scroll, touch or key press. It is plain inline
 * script, so skipping works from the first frame, before React has loaded.
 * Without JavaScript the overlay simply stays hidden and the hero is there.
 */
const DECIDE = `(function(){var d=document.documentElement,e=["pointerdown","keydown","wheel","touchmove","scroll"];try{if(sessionStorage.getItem("sole.intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="done";return}sessionStorage.setItem("sole.intro","1")}catch(x){d.dataset.intro="done";return}d.dataset.intro="play";function f(){d.dataset.intro="done";e.forEach(function(n){removeEventListener(n,f)})}e.forEach(function(n){addEventListener(n,f,{passive:true})});setTimeout(f,${INTRO_MS})})()`;

/** the bean is on screen for a second and a half, and moving: phones take the small file */
export const BEAN_SIZES = "(max-width: 767px) 52vw, 760px";

function Half({ side, bean }: { side: "l" | "r"; bean: ImageAsset }) {
  const srcSet = (ext: string) => bean.widths.map((w) => `${bean.file}-${w}.${ext} ${w}w`).join(", ");
  return (
    <div className={`intro-half intro-half--${side}`}>
      <div className="intro-wall" />
      <picture className="intro-bean">
        <source type="image/avif" srcSet={srcSet("avif")} sizes={BEAN_SIZES} />
        <source type="image/webp" srcSet={srcSet("webp")} sizes={BEAN_SIZES} />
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
    </>
  );
}
