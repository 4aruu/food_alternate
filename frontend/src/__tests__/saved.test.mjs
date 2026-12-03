// Run with: node --test src/__tests__/saved.test.mjs  (from frontend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SAVED_MAX, parseSaved, toggleId } from '../utils/saved.js';

test('saving adds the id at the front; saving again removes it', () => {
  assert.deepEqual(toggleId([], 4), [4]);
  assert.deepEqual(toggleId([4], 7), [7, 4]);
  assert.deepEqual(toggleId([7, 4], 4), [7]);
});

test('only positive integer ids can be saved', () => {
  const ids = [3];
  for (const bad of [0, -1, 2.5, '5', null, undefined, NaN]) {
    assert.equal(toggleId(ids, bad), ids);
  }
});

test('stored text is read defensively: unique ids only, never more than the cap', () => {
  assert.deepEqual(parseSaved('[3, 3, "x", 9, -2, 1.5, {"id": 4}]'), [3, 9]);
  assert.deepEqual(parseSaved('not json'), []);
  assert.deepEqual(parseSaved('{"a": 1}'), []);
  assert.deepEqual(parseSaved(null), []);
  const many = JSON.stringify(Array.from({ length: SAVED_MAX + 20 }, (_, i) => i + 1));
  assert.equal(parseSaved(many).length, SAVED_MAX);
});

test('the list never grows past the cap', () => {
  const full = Array.from({ length: SAVED_MAX }, (_, i) => i + 1);
  const next = toggleId(full, 999);
  assert.equal(next.length, SAVED_MAX);
  assert.equal(next[0], 999);
});
