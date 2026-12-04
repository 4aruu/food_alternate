// Run with: node --test src/__tests__/splash.test.mjs  (from frontend/)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  ENTER_CLASS,
  FILL_ANIMATION,
  INTRO_KEY,
  LEAVE_CLASS,
  dismissSplash,
  resetSplashForTests,
} from '../utils/splash.js';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

const classList = () => {
  const set = new Set();
  return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), set };
};

// A minimal document: one #splash element whose fill animation finishes
// when the test says so.
const fakeDoc = ({ seen = false, animations = [] } = {}) => {
  const root = { classList: classList() };
  if (seen) root.classList.add('intro-seen');
  const el = {
    classList: classList(),
    removed: false,
    listeners: [],
    remove() { this.removed = true; },
    getAnimations: () => animations,
    addEventListener(type, fn) { this.listeners.push([type, fn]); },
  };
  const doc = { documentElement: root, getElementById: (id) => (id === 'splash' && !el.removed ? el : null) };
  return { doc, el, root };
};

beforeEach(() => resetSplashForTests());

test('the screen waits for the fill to finish before it leaves', async () => {
  let finish;
  const fill = { animationName: FILL_ANIMATION, finished: new Promise((r) => { finish = r; }) };
  const { doc, el, root } = fakeDoc({ animations: [fill] });
  const done = dismissSplash(doc);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(el.classList.contains(LEAVE_CLASS), false, 'must not leave mid-fill');
  finish();
  assert.equal(await done, true);
  assert.ok(el.classList.contains(LEAVE_CLASS));
  assert.ok(root.classList.contains(ENTER_CLASS));
});

test('with no fill running (reduced motion) it leaves at once, and the exit removes it', async () => {
  const { doc, el, root } = fakeDoc();
  assert.equal(await dismissSplash(doc), true);
  assert.ok(el.classList.contains(LEAVE_CLASS));
  const [, onEnd] = el.listeners.find(([type]) => type === 'animationend');
  onEnd({ target: el, pseudoElement: '::after' });
  assert.equal(el.removed, false, "the wavy edge's own animation does not count");
  onEnd({ target: el, pseudoElement: '' });
  assert.equal(el.removed, true);
  assert.equal(root.classList.contains(ENTER_CLASS), false);
});

test('a tab that has seen it removes it at once, with no exit', async () => {
  const { doc, el } = fakeDoc({ seen: true });
  assert.equal(await dismissSplash(doc), false);
  assert.equal(el.removed, true);
  assert.equal(el.classList.contains(LEAVE_CLASS), false);
});

test('dismissing twice (StrictMode effects) runs the exit once', async () => {
  const { doc } = fakeDoc();
  assert.equal(await dismissSplash(doc), true);
  assert.equal(await dismissSplash(doc), false);
});

test('index.html draws the screen before the app, with a skip flag and a safety net', () => {
  const headEnd = html.indexOf('</head>');
  const flag = html.indexOf(`sessionStorage.getItem('${INTRO_KEY}')`);
  assert.ok(flag > 0 && flag < headEnd, 'the "seen in this tab" check must run in <head>, before first paint');
  assert.ok(html.indexOf("'pakaram-theme'") < flag, 'theme must be applied first, so the screen has the right colours');
  assert.ok(html.indexOf('id="splash"') < html.indexOf('id="root"'), 'the screen must come before the app root');
  assert.match(html, /\.intro-seen #splash \{ display: none; \}/);
  assert.match(html, /<noscript><style>#splash \{ display: none; \}<\/style><\/noscript>/);
  assert.match(html, /setTimeout\(function \(\) \{\s*var splash = document\.getElementById\('splash'\);\s*if \(splash\) splash\.remove\(\);\s*\}, \d+\)/);
  assert.ok(html.includes(`@keyframes ${FILL_ANIMATION}`), 'fill animation name must match splash.js');
  assert.ok(html.includes(`#splash.${LEAVE_CLASS}`), 'leave class must match splash.js');
  assert.match(html, /role="status"[\s\S]*Loading Pakaram/);
});

test('reduced motion: no water, no wave edge, and the screen only fades', () => {
  const block = html.slice(html.indexOf('@media (prefers-reduced-motion: reduce)'), html.indexOf('</style>'));
  assert.match(block, /\.splash-fill \{ animation: none;/);
  assert.match(block, /#splash::after \{ display: none; \}/);
  assert.match(block, /#splash\.splash-leave \{ animation: splash-fade/);
});

test('both themes draw the faint food pattern behind the word', () => {
  const light = html.match(/#splash \{[^}]*background: url\("data:image\/svg\+xml,[^"]*stroke-opacity='(\.\d+)'/);
  const dark = html.match(/\.dark #splash \{[^}]*background-image: url\("data:image\/svg\+xml,[^"]*stroke-opacity='(\.\d+)'/);
  assert.ok(light && dark, 'pattern missing in a theme');
  // Faint, but visible: light lines on near-black need more strength than
  // dark lines on off-white to show at all.
  assert.ok(Number(light[1]) <= 0.08, 'light pattern must stay faint');
  assert.ok(Number(dark[1]) >= 0.1 && Number(dark[1]) <= 0.14, 'dark pattern must be faint but visible');
});

test('the landing page uses the same food drawings, a little fainter, on background and bands only', () => {
  const css = readFileSync(new URL('../styles/index.css', import.meta.url), 'utf8');
  const landing = readFileSync(new URL('../pages/landing-page/index.jsx', import.meta.url), 'utf8');
  const shapes = (uri) => decodeURIComponent(uri).match(/<path d='[^']+'\/>/g).join('');
  const splash = html.match(/#splash \{[^}]*background: url\("(data:image\/svg\+xml,[^"]*)"/)[1];
  const patterns = {
    ':root': css.match(/:root \{ --food-pattern: url\("(data:image\/svg\+xml,[^"]*)"\); \}/),
    '.dark': css.match(/\.dark \{ --food-pattern: url\("(data:image\/svg\+xml,[^"]*)"\); \}/),
  };
  for (const [scope, min, max] of [[':root', 0.03, 0.05], ['.dark', 0.08, 0.1]]) {
    const m = patterns[scope];
    assert.ok(m, `${scope} pattern missing`);
    assert.equal(shapes(m[1]), shapes(splash), `${scope} drawings must match the opening screen`);
    const strength = Number(decodeURIComponent(m[1]).match(/stroke-opacity='([.\d]+)'/)[1]);
    assert.ok(strength >= min && strength <= max, `${scope} landing pattern must be faint but visible`);
  }
  assert.match(landing, /className="food-pattern min-h-screen/);
  assert.equal((landing.match(/food-pattern-band/g) || []).length, 3);
});

test("the light theme opts out of the browser's forced dark mode, which wipes the pattern", () => {
  const css = readFileSync(new URL('../styles/index.css', import.meta.url), 'utf8');
  const theme = readFileSync(new URL('../utils/theme.js', import.meta.url), 'utf8');
  assert.match(css, /:root \{[^}]*color-scheme: only light;/);
  assert.match(html, /root\.style\.colorScheme = dark \? 'dark' : 'only light';/);
  assert.match(theme, /root\.style\.colorScheme = theme === 'dark' \? 'dark' : 'only light';/);
});
