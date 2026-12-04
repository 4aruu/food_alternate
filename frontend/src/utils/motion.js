// Motion preferences. Everything that moves on its own checks this first.

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The value a count-up shows at time t (ms since it started): eases out
 * from 0 to `end` over `duration`, whole numbers only, never past `end`.
 */
export function countUpValue(end, t, duration = 1200) {
  if (!Number.isFinite(end) || end <= 0) return 0;
  if (t >= duration) return end;
  const p = Math.max(0, t) / duration;
  const eased = 1 - (1 - p) ** 3;
  return Math.min(end, Math.round(end * eased));
}
