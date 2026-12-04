// The opening screen (#splash in index.html): "Pakaram" fills like water,
// then the screen flows away to the left. index.html draws it before any
// script loads and skips it when this tab has already seen it; this module
// decides when it leaves.

// sessionStorage key, also read by the inline script in index.html. Holds
// "1" only: a display flag for this tab, not user data.
export const INTRO_KEY = 'pakaram-intro';

// CSS animation names in index.html.
export const FILL_ANIMATION = 'splash-rise';
export const LEAVE_CLASS = 'splash-leave';
export const ENTER_CLASS = 'intro-enter';

// How long the exit flow and the page's entrance run (index.html, index.css).
export const LEAVE_MS = 950;

let dismissed = false;

// Resolves when the fill has finished, or at once when it is not running
// (reduced motion, or the animation already ended).
export const fillFinished = (el) => {
  const fill = el?.getAnimations?.({ subtree: true }).find((a) => a.animationName === FILL_ANIMATION);
  return fill ? fill.finished.then(() => undefined, () => undefined) : Promise.resolve();
};

// Called once the app has drawn its first page. Waits for the fill, then
// plays the exit and removes the screen. Calling it again does nothing.
export const dismissSplash = (doc = typeof document === 'undefined' ? null : document) => {
  if (dismissed || !doc) return Promise.resolve(false);
  const el = doc.getElementById('splash');
  if (!el) return Promise.resolve(false);
  dismissed = true;
  const root = doc.documentElement;
  // Already seen in this tab: index.html hid it before first paint.
  if (root.classList.contains('intro-seen')) {
    el.remove();
    return Promise.resolve(false);
  }
  return fillFinished(el).then(() => {
    root.classList.add(ENTER_CLASS);
    el.classList.add(LEAVE_CLASS);
    const remove = () => {
      el.remove();
      root.classList.remove(ENTER_CLASS);
    };
    // animationend can be missed (tab hidden, reduced motion with no
    // animation), so a timer removes it too.
    el.addEventListener('animationend', (event) => { if (event.target === el && !event.pseudoElement) remove(); });
    setTimeout(remove, LEAVE_MS + 100);
    return true;
  });
};

// For tests only.
export const resetSplashForTests = () => { dismissed = false; };
