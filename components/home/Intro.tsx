import { tearLeft, tearRight } from "@/lib/tear";
import { TearLip } from "@/components/graphic/TearLip";

/** How long the intro runs before the overlay is taken away for good (the CSS has finished by then). */
export const INTRO_MS = 3300;

/**
 * Runs before anything is painted. It decides whether the intro plays (once
 * per session, never with reduced motion) and ends it: when its time is up, or
 * at once on any click, scroll, touch or key press. Plain inline script, so
 * skipping works from the first frame, before React has loaded. Without
 * JavaScript the overlay simply stays hidden and the hero is there.
 */
const DECIDE = `(function(){var d=document.documentElement,e=["pointerdown","keydown","wheel","touchmove"];try{if(sessionStorage.getItem("sole.intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="done";return}sessionStorage.setItem("sole.intro","1")}catch(x){d.dataset.intro="done";return}d.dataset.intro="play";function f(){if(d.dataset.intro!=="play")return;d.dataset.intro="done";e.forEach(function(n){removeEventListener(n,f)});dispatchEvent(new Event("sole:intro"))}e.forEach(function(n){addEventListener(n,f,{passive:true})});setTimeout(f,${INTRO_MS})})()`;

/**
 * The home intro, after the Lounge reference: a near-black burgundy screen with
 * one glowing bean; a jagged tear opens down the middle and the two dark halves
 * slide apart (the torn paper showing on both lips) while the bean splits with
 * them and its shards burst out; the cup rises through the tear, and the halves
 * slide away to show the ivory hero. The bean halves, the shards and the cup
 * are the hero's own pieces (components/home/Hero.tsx), so the intro always
 * ends on exactly the hero's resting state. This overlay is only the two dark
 * halves and their paper lips.
 */
export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DECIDE }} />
      <div className="intro" aria-hidden="true" data-testid="intro">
        <TearLip side="r" className="intro-lip intro-lip--r" />
        <TearLip side="l" className="intro-lip intro-lip--l" />
        <div className="intro-half intro-half--l" style={{ clipPath: tearLeft }} />
        <div className="intro-half intro-half--r" style={{ clipPath: tearRight }} />
      </div>
    </>
  );
}
