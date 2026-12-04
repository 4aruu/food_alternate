// Light / dark theme. The choice is "system" (follow the device), "light" or
// "dark". Only that one word is stored, under THEME_KEY in localStorage: it
// is a display preference, not user data. index.html applies the same rule
// before first paint, so a dark page never flashes white.

export const THEME_KEY = 'pakaram-theme';
export const THEME_CHOICES = Object.freeze(['system', 'light', 'dark']);

// Browser theme-color for each resolved theme (the --ground token).
export const THEME_COLORS = Object.freeze({ light: '#F7F5F2', dark: '#0E0F0E' });

export const isChoice = (value) => THEME_CHOICES.includes(value);

// The choice after this one: system → light → dark → system.
export const nextChoice = (choice) =>
  THEME_CHOICES[(THEME_CHOICES.indexOf(isChoice(choice) ? choice : 'dark') + 1) % THEME_CHOICES.length];

// "light" or "dark" for a choice, given whether the device prefers dark.
export const resolveTheme = (choice, prefersDark) =>
  choice === 'dark' || (choice !== 'light' && Boolean(prefersDark)) ? 'dark' : 'light';

// Stored choice, or "system" when missing, invalid or storage is blocked.
export const readChoice = (storage) => {
  try {
    const value = storage?.getItem(THEME_KEY);
    return isChoice(value) ? value : 'system';
  } catch {
    return 'system';
  }
};

// "system" removes the key, so the device setting applies again.
export const writeChoice = (storage, choice) => {
  try {
    if (choice === 'system') storage?.removeItem(THEME_KEY);
    else if (isChoice(choice)) storage?.setItem(THEME_KEY, choice);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
};

// ── Browser store (used by ThemeToggle through useSyncExternalStore) ──

const hasWindow = () => typeof window !== 'undefined';
const darkQuery = () => (hasWindow() && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);
const listeners = new Set();
let current = hasWindow() ? readChoice(window.localStorage) : 'system';

const apply = () => {
  if (typeof document === 'undefined') return;
  const theme = resolveTheme(current, darkQuery()?.matches);
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme === 'dark' ? 'dark' : 'only light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
};

export const getChoice = () => current;

export const setChoice = (choice) => {
  if (!isChoice(choice)) return;
  current = choice;
  if (hasWindow()) writeChoice(window.localStorage, choice);
  apply();
  listeners.forEach((listener) => listener());
};

export const subscribeChoice = (listener) => {
  listeners.add(listener);
  // While on "system", follow the device when its setting changes.
  const query = darkQuery();
  const onChange = () => {
    if (current === 'system') {
      apply();
      listener();
    }
  };
  query?.addEventListener?.('change', onChange);
  return () => {
    listeners.delete(listener);
    query?.removeEventListener?.('change', onChange);
  };
};

// ── The sliding switch ──────────────────────────────────────────
// Left to right: sun, follow the device, moon.
export const SWITCH_ORDER = Object.freeze(['light', 'system', 'dark']);

// 1 when the thumb moves right, -1 when it moves left, 0 when it stays.
export const switchDirection = (from, to) => {
  const a = SWITCH_ORDER.indexOf(from);
  const b = SWITCH_ORDER.indexOf(to);
  if (a < 0 || b < 0 || a === b) return 0;
  return b > a ? 1 : -1;
};

// The new theme wipes across the screen the same way the thumb moves:
// from the left edge when it moves right, from the right edge otherwise.
export const wipeClipPath = (direction) =>
  direction < 0
    ? ['inset(0 0 0 100%)', 'inset(0 0 0 0)']
    : ['inset(0 100% 0 0)', 'inset(0 0 0 0)'];
