// Run with: node --test src/__tests__/history.test.mjs  (from frontend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { getTimeAgo } from '../utils/history.js';

const NOW = new Date('2026-06-15T12:00:00Z');
const ago = (seconds) => new Date(NOW.getTime() - seconds * 1000).toISOString();

test('recent views count up in minutes and hours', () => {
  assert.equal(getTimeAgo(ago(10), NOW), 'Just now');
  assert.equal(getTimeAgo(ago(60), NOW), '1 min ago');
  assert.equal(getTimeAgo(ago(5 * 60), NOW), '5 mins ago');
  assert.equal(getTimeAgo(ago(3600), NOW), '1 hour ago');
  assert.equal(getTimeAgo(ago(3 * 3600), NOW), '3 hours ago');
});

test('older views are not all called "Yesterday"', () => {
  assert.equal(getTimeAgo(ago(30 * 3600), NOW), 'Yesterday');
  assert.equal(getTimeAgo(ago(3 * 86400), NOW), '3 days ago');
  const old = getTimeAgo(ago(40 * 86400), NOW);
  assert.notEqual(old, 'Yesterday');
  assert.match(old, /2026/);
});

test('missing or broken dates show nothing', () => {
  assert.equal(getTimeAgo('', NOW), '');
  assert.equal(getTimeAgo(undefined, NOW), '');
  assert.equal(getTimeAgo('not a date', NOW), '');
});
