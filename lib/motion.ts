// Motion, in one place. "Still" means nothing moves on its own: no idle animation, no autoplay, no looping. Scroll-driven
// scenes still follow the scroll, because that movement is the reader's own.
//
// The truth lives on <html> as the `still` class: the user's saved choice wins; with no choice the system's
// "reduce motion" setting decides (and is followed live). MOTION_SCRIPT runs in <head> before first paint, so scenes
// read the right value when they mount. `html.still` also switches CSS animations and transitions off (globals.css).


export const MOTION_KEY = "saerix-motion";
export const MOTION_EVENT = "saerix:motion";

export const MOTION_SCRIPT = `(function(){try{var s=localStorage.getItem("${MOTION_KEY}");var still=s?s==="still":matchMedia("(prefers-reduced-motion: reduce)").matches;if(still)document.documentElement.classList.add("still")}catch(e){}})()`;

export const isStill = (): boolean =>
  typeof document !== "undefined" &&
  document.documentElement.classList.contains("still");

const stored = (): "on" | "still" | null => {
  try {
    const v = localStorage.getItem(MOTION_KEY);
    return v === "on" || v === "still" ? v : null;
  } catch {
    return null;
  }
};

export function setStill(still: boolean): void {
  document.documentElement.classList.toggle("still", still);
  try {
    localStorage.setItem(MOTION_KEY, still ? "still" : "on");
  } catch {
    /* no storage: the choice lasts for this visit */
  }
  dispatchEvent(new Event(MOTION_EVENT));
}

// calls back when the value may have changed: the user flipped the switch, or the system setting moved while there is no saved choice
export function subscribe(cb: () => void): () => void {
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const onSystem = () => {
    if (stored()) return;
    document.documentElement.classList.toggle("still", mq.matches);
    cb();
  };
  addEventListener(MOTION_EVENT, cb);
  mq.addEventListener("change", onSystem);
  return () => {
    removeEventListener(MOTION_EVENT, cb);
    mq.removeEventListener("change", onSystem);
  };
}

// for canvas scenes that keep a `let reduce` and cannot re-run their setup: returns the unsubscribe
export const watchStill = (cb: (still: boolean) => void): (() => void) =>
  subscribe(() => cb(isStill()));
