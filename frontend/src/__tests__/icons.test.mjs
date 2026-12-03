// Run with: node --test src/__tests__/icons.test.mjs  (from frontend/)
// AppIcon renders only icons listed in components/icons.js. This test finds
// every icon name the source passes to <Icon> (directly, in a ternary, or
// through an `icon:` field) and checks the map has it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('..', import.meta.url));

const sourceFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return entry.name === '__tests__' ? [] : sourceFiles(path);
  return /\.jsx?$/.test(entry.name) ? [path] : [];
});

const mapText = readFileSync(join(SRC, 'components', 'icons.js'), 'utf8');
const mapBody = mapText.match(/ICONS = Object\.freeze\(\{([\s\S]*?)\}\);/)[1];
const mapped = new Set(mapBody.split(',').map((s) => s.trim()).filter(Boolean));

// Icon names are PascalCase; this skips other strings in a condition, such as
// the 'protein' in `f.field === 'protein' ? 'Dumbbell' : 'Flame'`.
const literals = (text) => [...text.matchAll(/['"]([A-Z][A-Za-z0-9]*)['"]/g)].map((m) => m[1]);

const usedIcons = () => {
  const used = new Map();
  const add = (name, file) => {
    if (!used.has(name)) used.set(name, file);
  };
  for (const file of sourceFiles(SRC)) {
    const text = readFileSync(file, 'utf8');
    const where = relative(SRC, file);
    for (const m of text.matchAll(/<Icon\b[^>]*?\bname="([^"]+)"/g)) add(m[1], where);
    for (const m of text.matchAll(/<Icon\b[^>]*?\bname=\{([^}]*)\}/g)) literals(m[1]).forEach((n) => add(n, where));
    // `icon: 'Heart'` or `icon: cond ? 'Dumbbell' : 'Flame'`
    for (const m of text.matchAll(/\bicon:\s*([^,}\n]+)/g)) literals(m[1]).forEach((n) => add(n, where));
    // ThemeToggle keeps its icon names in a local ICONS object.
    for (const m of text.matchAll(/const ICONS = \{([^}]*)\}/g)) {
      [...m[1].matchAll(/:\s*['"]([^'"]+)['"]/g)].forEach((v) => add(v[1], where));
    }
  }
  return used;
};

test('every icon the source names is in the icon map', () => {
  const used = usedIcons();
  assert.ok(used.size > 20, `found only ${used.size} icon names; the scan is probably broken`);
  const missing = [...used].filter(([name]) => !mapped.has(name)).map(([name, file]) => `${name} (${file})`);
  assert.deepEqual(missing, []);
});

test('the scan sees every icon in the map, so nothing in it is dead weight', () => {
  const used = usedIcons();
  assert.deepEqual([...mapped].filter((name) => !used.has(name)), []);
});

test('AppIcon no longer imports the whole icon library', () => {
  const appIcon = readFileSync(join(SRC, 'components', 'AppIcon.jsx'), 'utf8');
  assert.doesNotMatch(appIcon, /import \* as/);
  assert.doesNotMatch(mapText, /import \* as/);
});
