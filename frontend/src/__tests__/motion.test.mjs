import { test } from 'node:test';
import assert from 'node:assert/strict';

import { countUpValue, prefersReducedMotion } from '../utils/motion.js';

test('countUpValue starts at 0, ends exactly at the target and never passes it', () => {
  assert.equal(countUpValue(231, 0), 0);
  assert.equal(countUpValue(231, 1200), 231);
  assert.equal(countUpValue(231, 5000), 231);
  let last = 0;
  for (let t = 0; t <= 1200; t += 50) {
    const v = countUpValue(231, t);
    assert.ok(Number.isInteger(v), `whole number at ${t}`);
    assert.ok(v >= last && v <= 231, `monotonic and bounded at ${t}`);
    last = v;
  }
});

test('countUpValue treats bad targets as 0', () => {
  for (const bad of [0, -5, NaN, Infinity, undefined]) assert.equal(countUpValue(bad, 600), 0);
});

test('prefersReducedMotion is false without a window', () => {
  assert.equal(prefersReducedMotion(), false);
});

test('reduced motion switches off every page, card, tab and theme animation', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../styles/index.css', import.meta.url), 'utf8');
  const block = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
  // Same selector as the animation itself, so the override is as specific.
  for (const selector of ['.route-enter main > :not(.reveal)', '.stagger-in > *', '.nav-pill', '.theme-thumb']) {
    assert.ok(block.includes(selector), `reduced-motion block must cover ${selector}`);
  }
  assert.ok(css.includes('.route-enter main > :not(.reveal) {\n  animation: rise-in'), 'page-enter selector changed; update the reduced-motion block too');
});
