// src/utils/history.js
// Recently opened dishes, kept in this browser only. Holds public dish data
// (name, photo, category, nutrition), never anything the user typed.

export const HISTORY_KEY = 'user_history';
export const HISTORY_MAX = 10;

const sameDish = (a, b) => (a.id !== undefined && b.id !== undefined ? a.id === b.id : a.name === b.name);

export const addToHistory = (foodItem) => {
  try {
    const existing = getHistory();
    // Viewing the same dish again moves it to the front.
    const filtered = existing.filter((item) => !sameDish(item, foodItem));
    const newItem = { ...foodItem, viewedAt: new Date().toISOString() };
    const updated = [newItem, ...filtered].slice(0, HISTORY_MAX);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving history', e);
  }
};

export const getHistory = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    // Entries open a dish by id, so one without a positive integer id is dropped.
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item.name === 'string' && Number.isInteger(item.id) && item.id > 0)
      : [];
  } catch (e) {
    return [];
  }
};

export const clearHistory = () => {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error('Error clearing history', e);
  }
};

const plural = (n, unit) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;

// "Time ago" that says what it means: older than a day is counted in days,
// older than a week shows the date. `now` is injectable for tests.
export const getTimeAgo = (dateString, now = new Date()) => {
  if (!dateString) return '';
  const then = new Date(dateString);
  if (Number.isNaN(then.getTime())) return '';
  const diff = (now - then) / 1000; // seconds

  if (diff < 60) return 'Just now';
  if (diff < 3600) return plural(Math.floor(diff / 60), 'min');
  if (diff < 86400) return plural(Math.floor(diff / 3600), 'hour');
  if (diff < 172800) return 'Yesterday';
  if (diff < 604800) return plural(Math.floor(diff / 86400), 'day');
  return then.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};
