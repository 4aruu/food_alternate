import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DISH_ROUTE, dishPath, parseDishId } from '../utils/routes.js';
import { LOAD_ERROR_MESSAGES, healthState, loadErrorMessage } from '../utils/api.js';

test('dishPath builds the dish address from a positive integer id', () => {
  assert.equal(dishPath(87), '/dish/87');
  assert.equal(DISH_ROUTE, '/dish/:id');
});

test('dishPath rejects anything but a positive integer id', () => {
  for (const bad of [0, -1, 1.5, '87', null, undefined, NaN]) {
    assert.throws(() => dishPath(bad), /Invalid dish id/);
  }
});

test('parseDishId reads only plain positive integers', () => {
  assert.equal(parseDishId('87'), 87);
  assert.equal(parseDishId('1'), 1);
  for (const bad of ['0', '-3', '1.5', '12abc', '', ' 87', '087', '1234567890', undefined, null]) {
    assert.equal(parseDishId(bad), null, String(bad));
  }
});

test('loadErrorMessage names the real cause', () => {
  assert.equal(loadErrorMessage({ status: 503 }), LOAD_ERROR_MESSAGES.databaseOffline);
  assert.equal(loadErrorMessage({ status: 429 }), LOAD_ERROR_MESSAGES.busy);
  assert.equal(loadErrorMessage({ status: 408 }), LOAD_ERROR_MESSAGES.noAnswer);
  assert.equal(loadErrorMessage(new TypeError('Failed to fetch')), LOAD_ERROR_MESSAGES.noAnswer);
  assert.equal(loadErrorMessage({ status: 500 }), LOAD_ERROR_MESSAGES.failed);
  assert.equal(loadErrorMessage(null), LOAD_ERROR_MESSAGES.noAnswer);
});

test('healthState tells a database outage from other failures', () => {
  assert.equal(healthState(200, { status: 'ok', database: 'connected' }), 'ready');
  assert.equal(healthState(503, { status: 'unhealthy', database: 'unreachable' }), 'databaseOffline');
  assert.equal(healthState(503, null), 'unavailable');
  assert.equal(healthState(502, { database: 'unreachable' }), 'unavailable');
  assert.equal(healthState(404, {}), 'unavailable');
});

test('no page links to the old dish address', () => {
  const files = [
    'components/ui/Header.jsx',
    'pages/food-search-results/index.jsx',
    'pages/landing-page/index.jsx',
    'pages/user-dashboard/index.jsx',
    'pages/nutrition-explorer-modal/index.jsx',
  ];
  for (const file of files) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /navigate\(\s*'\/nutrition-explorer-modal'/, file);
  }
});

test('Vercel serves every route from index.html, from the app folder', () => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.rewrites, [{ source: '/(.*)', destination: '/index.html' }]);
});
