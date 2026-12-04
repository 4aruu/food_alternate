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
