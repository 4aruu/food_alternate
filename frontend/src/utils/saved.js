// Saved dishes: a list of dish ids in localStorage under SAVED_KEY. Ids only,
// never names, allergens or anything about the person: the dishes themselves
// are looked up again from GET /foods when shown.

export const SAVED_KEY = 'pakaram-saved';
export const SAVED_MAX = 100;

const isId = (value) => Number.isInteger(value) && value > 0;

// Stored text → unique positive integer ids, newest first, at most SAVED_MAX.
// Anything malformed reads as an empty list.
export const parseSaved = (raw) => {
  try {
    const value = JSON.parse(raw ?? '[]');
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter(isId))].slice(0, SAVED_MAX);
  } catch {
    return [];
  }
};

// Adds the id at the front, or removes it if already saved.
export const toggleId = (ids, id) => {
  if (!isId(id)) return ids;
  return ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids].slice(0, SAVED_MAX);
};

// ── Browser store (used through useSyncExternalStore) ──

const hasWindow = () => typeof window !== 'undefined';
const listeners = new Set();

const read = () => {
  try {
    return hasWindow() ? parseSaved(window.localStorage.getItem(SAVED_KEY)) : [];
  } catch {
    return [];
  }
};

let current = read();
const EMPTY = Object.freeze([]);

export const getSaved = () => current;
export const getServerSaved = () => EMPTY;

export const toggleSaved = (id) => {
  const next = toggleId(current, id);
  if (next === current) return;
  current = next;
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(current));
  } catch {
    // Storage blocked: saved for this page only.
  }
  listeners.forEach((listener) => listener());
};

export const clearSaved = () => {
  current = [];
  try {
    window.localStorage.removeItem(SAVED_KEY);
  } catch {
    // Storage blocked.
  }
  listeners.forEach((listener) => listener());
};

export const subscribeSaved = (listener) => {
  listeners.add(listener);
  // Keep other open tabs in step.
  const onStorage = (event) => {
    if (event.key === SAVED_KEY || event.key === null) {
      current = read();
      listener();
    }
  };
  if (hasWindow()) window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (hasWindow()) window.removeEventListener('storage', onStorage);
  };
};
