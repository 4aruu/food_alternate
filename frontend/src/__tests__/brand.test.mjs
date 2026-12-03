// Run with: node --test src/__tests__/brand.test.mjs  (from frontend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { APP_NAME, APP_NAME_ML } from '../constants/brand.js';

const indexHtml = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('the product name is Pakaram', () => {
  assert.equal(APP_NAME, 'Pakaram');
  assert.equal(APP_NAME_ML, 'പകരം');
});

test('the index.html title contains APP_NAME', () => {
  const title = indexHtml.match(/<title>([^<]*)<\/title>/);
  assert.ok(title, 'index.html has no <title>');
  assert.ok(title[1].includes(APP_NAME), title[1]);
});

test('index.html no longer names the old product', () => {
  assert.doesNotMatch(indexHtml, /NutriAI|NutriSwap/);
});
