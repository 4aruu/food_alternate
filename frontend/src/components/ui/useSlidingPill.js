import { useEffect, useLayoutEffect } from 'react';
import { prefersReducedMotion } from '../../utils/motion';

// Where each menu's pill last sat. The header is rendered by every page, so
// it remounts on navigation; remembering the last place lets the pill slide
// from the old tab to the new one instead of appearing there.
const lastPlace = new Map();

const measure = (container) => {
  const active = container.querySelector('[aria-current="page"]');
  if (!active || active.offsetWidth === 0) return null;
  // The pill is positioned in the same box the links measure against.
  return { x: active.offsetLeft, y: active.offsetTop, w: active.offsetWidth, h: active.offsetHeight };
};

const place = (pill, to, from) => {
  pill.style.top = `${to.y}px`;
  pill.style.width = `${to.w}px`;
  pill.style.height = `${to.h}px`;
  // FLIP: start at the old place (scaled to the old width), then let the
  // transform transition carry it to the new one. Transform only.
  // With no old place it appears where it belongs, with no slide.
  const end = `translateX(${to.x}px)`;
  // Already heading there (an effect run twice): leave the slide running.
  if (pill.style.transform === end && pill.style.opacity === '1') return;
  const start = from ? `translateX(${from.x}px) scaleX(${from.w / to.w})` : end;
  pill.style.transition = 'none';
  pill.style.transform = start;
  pill.style.opacity = '1';
  pill.getBoundingClientRect();
  pill.style.transition = '';
  pill.style.transform = end;
};

// Slides `pillRef` under the link marked aria-current="page" in `containerRef`.
// `name` keeps menus apart; `pathname` re-runs it on navigation.
export default function useSlidingPill(containerRef, pillRef, name, pathname) {
  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;
    const to = measure(container);
    if (!to) {
      pill.style.opacity = '0';
      return;
    }
    const from = prefersReducedMotion() ? null : lastPlace.get(name);
    place(pill, to, from);
    lastPlace.set(name, to);
  }, [containerRef, pillRef, name, pathname]);

  // Re-measure when the menu changes size (rotation, resizing, or a page
  // that was mounted hidden and is now shown), with no slide.
  useEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return undefined;
    const update = () => {
      const to = measure(container);
      if (!to) return;
      const last = lastPlace.get(name);
      if (last && last.x === to.x && last.y === to.y && last.w === to.w && last.h === to.h && pill.style.opacity === '1') return;
      place(pill, to, null);
      lastPlace.set(name, to);
    };
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, pillRef, name]);
}
