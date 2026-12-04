// Run with: node --test src/__tests__/theme.test.mjs  (from frontend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  SWITCH_ORDER,
  THEME_KEY,
  THEME_COLORS,
  nextChoice,
  readChoice,
  resolveTheme,
  switchDirection,
  wipeClipPath,
  writeChoice,
} from '../utils/theme.js';

const source = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
};

test('the toggle cycles system → light → dark → system', () => {
  assert.equal(nextChoice('system'), 'light');
  assert.equal(nextChoice('light'), 'dark');
  assert.equal(nextChoice('dark'), 'system');
  assert.equal(nextChoice('nonsense'), 'system');
});

test('system follows the device; light and dark override it', () => {
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme(undefined, undefined), 'light');
});

test('only a valid choice is read back; anything else is system', () => {
  assert.equal(readChoice(memoryStorage({ [THEME_KEY]: 'dark' })), 'dark');
  assert.equal(readChoice(memoryStorage({ [THEME_KEY]: 'purple' })), 'system');
  assert.equal(readChoice(memoryStorage()), 'system');
  assert.equal(readChoice({ getItem: () => { throw new Error('blocked'); } }), 'system');
  assert.equal(readChoice(undefined), 'system');
});

test('choosing system clears the stored key; invalid choices are not stored', () => {
  const storage = memoryStorage();
  writeChoice(storage, 'dark');
  assert.deepEqual(storage.data, { [THEME_KEY]: 'dark' });
  writeChoice(storage, 'system');
  assert.deepEqual(storage.data, {});
  writeChoice(storage, '<script>');
  assert.deepEqual(storage.data, {});
  assert.doesNotThrow(() => writeChoice({ setItem: () => { throw new Error('blocked'); } }, 'light'));
});

test('index.html applies the stored theme before first paint, with the same key and colours', () => {
  const html = source('../../index.html');
  const headEnd = html.indexOf('</head>');
  const script = html.indexOf(`'${THEME_KEY}'`);
  assert.ok(script > 0 && script < headEnd, 'theme script must be in <head>');
  assert.ok(html.includes(THEME_COLORS.light) && html.includes(THEME_COLORS.dark));
});

test('tailwind uses class-based dark mode and both themes define every token', () => {
  assert.match(source('../../tailwind.config.js'), /darkMode:\s*'class'/);
  const css = source('../styles/index.css');
  const block = (selector) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)));
  const names = (text) => [...text.matchAll(/--([a-z0-9-]+):/g)].map((m) => m[1]).sort();
  assert.deepEqual(names(block('.dark')), names(block(':root')));
  assert.ok(names(block(':root')).includes('accent'));
});

test('switch order runs sun, device, moon, and the direction follows the thumb', () => {
  assert.deepEqual([...SWITCH_ORDER], ['light', 'system', 'dark']);
  assert.equal(switchDirection('light', 'dark'), 1);
  assert.equal(switchDirection('system', 'dark'), 1);
  assert.equal(switchDirection('dark', 'light'), -1);
  assert.equal(switchDirection('dark', 'system'), -1);
  assert.equal(switchDirection('light', 'light'), 0);
  assert.equal(switchDirection('nonsense', 'dark'), 0);
  // Moving right reveals the new theme from the left edge, and the reverse.
  assert.deepEqual(wipeClipPath(1), ['inset(0 100% 0 0)', 'inset(0 0 0 0)']);
  assert.deepEqual(wipeClipPath(-1), ['inset(0 0 0 100%)', 'inset(0 0 0 0)']);
  assert.deepEqual(wipeClipPath(0), wipeClipPath(1));
});
