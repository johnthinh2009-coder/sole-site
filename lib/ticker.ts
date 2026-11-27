/**
 * The one requestAnimationFrame loop for pointer- and scroll-driven motion.
 * Anything that moves per frame subscribes here; the loop only runs while
 * something is subscribed and awake, and sleeps while the tab is hidden.
 * Scroll and pointer positions are read from passive listeners (no layout
 * reads in the loop).
 */
type Tick = (now: number) => void;

const subscribers = new Set<Tick>();
let frame = 0;

export const input = { scrollY: 0, px: 0, py: 0, vw: 1, vh: 1 };

function loop(now: number) {
  frame = 0;
  for (const tick of subscribers) tick(now);
  if (subscribers.size && !document.hidden) frame = requestAnimationFrame(loop);
}

/** wake the loop up (after a scroll, a pointer move or a subscriber coming back on screen) */
export function wake() {
  if (!frame && subscribers.size && typeof document !== "undefined" && !document.hidden) frame = requestAnimationFrame(loop);
}

let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const size = () => {
    input.vw = window.innerWidth;
    input.vh = window.innerHeight;
  };
  size();
  input.scrollY = window.scrollY;
  window.addEventListener("resize", size, { passive: true });
  window.addEventListener(
    "scroll",
    () => {
      input.scrollY = window.scrollY;
      wake();
    },
    { passive: true },
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      input.px = (event.clientX / input.vw) * 2 - 1;
      input.py = (event.clientY / input.vh) * 2 - 1;
      wake();
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", wake);
}

/** Subscribe a per-frame function; returns the unsubscribe. */
export function onTick(tick: Tick) {
  listen();
  subscribers.add(tick);
  wake();
  return () => {
    subscribers.delete(tick);
  };
}
