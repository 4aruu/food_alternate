// Run with: node --test src/__tests__/chipStyles.test.mjs  (from frontend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { FOCUS_RING, PRESSED_CHIP } from '../constants/chipStyles.js';

const classes = (value) => value.split(/\s+/).filter(Boolean);
const source = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');

test('selected chips: accent fill, on-accent text, 3px accent border, keyed on aria-pressed', () => {
  assert.deepEqual(classes(PRESSED_CHIP).sort(), [
    'aria-pressed:bg-accent',
    'aria-pressed:border-[3px]',
    'aria-pressed:border-accent',
    'aria-pressed:text-on-accent',
  ]);
});

test('focus: 3px dashed ink outline, 3px offset, no ring', () => {
  assert.deepEqual(classes(FOCUS_RING).sort(), [
    'focus-visible:outline',
    'focus-visible:outline-[3px]',
    'focus-visible:outline-dashed',
    'focus-visible:outline-ink',
    'focus-visible:outline-offset-[3px]',
    'focus-visible:ring-0',
    'focus-visible:ring-offset-0',
  ]);
});

test('chip styles use token names, not hex or a white border', () => {
  for (const value of [PRESSED_CHIP, FOCUS_RING]) {
    assert.doesNotMatch(value, /#[0-9a-f]{3,8}\b/i);
    assert.doesNotMatch(value, /border-white|violet-|yellow-/);
  }
});

test('the accent tokens are defined in tailwind.config.js', () => {
  const config = source('../../tailwind.config.js');
  assert.match(config, /accent:\s*token\('accent'\)/);
  assert.match(config, /'on-accent':\s*token\('on-accent'\)/);
});
