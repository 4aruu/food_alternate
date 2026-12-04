// Run with: node --test src/__tests__/compare.test.mjs  (from frontend/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../pages/food-comparison-tool/index.jsx', import.meta.url), 'utf8');

test('every dish photo on the comparison page is the same size', () => {
  // Automatic table layout sizes columns by content, so a long dish name
  // made its photo bigger. Fixed layout splits the width equally.
  assert.match(page, /<table className=\{`w-full table-fixed /);
  // The label column has a set width; the dish columns share the rest.
  assert.match(page, /<td className="sticky left-0 z-10 bg-surface w-24 sm:w-44" \/>/);
  // Each photo fills its column at one shape.
  assert.match(page, /<DishImage src=\{food\.image\} className="w-full aspect-\[4\/3\] [^"]*object-cover/);
});
