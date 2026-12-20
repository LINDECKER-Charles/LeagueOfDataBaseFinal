// The Playwright lookup: overridable by the documented variable, and a null (not a crash)
// when it cannot be resolved, so the tool can print how to install it.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { PLAYWRIGHT_FROM_ENV, loadChromium } from '../playwright-loader.mjs';

const MARKER = { name: 'fake-chromium' };
const FAKE_PACKAGE = '{"name":"@playwright/test","version":"0.0.0","main":"index.cjs"}';
const FAKE_ENTRY = `module.exports = { chromium: ${JSON.stringify(MARKER)} };`;

test('returns null when Playwright cannot be resolved', () => {
  assert.equal(loadChromium({ [PLAYWRIGHT_FROM_ENV]: import.meta.dirname }), null);
});

test('honours the override directory', () => {
  const root = mkdtempSync(join(tmpdir(), 'lodb-playwright-'));
  try {
    const module = join(root, 'node_modules', '@playwright', 'test');
    mkdirSync(module, { recursive: true });
    writeFileSync(join(module, 'package.json'), FAKE_PACKAGE);
    writeFileSync(join(module, 'index.cjs'), FAKE_ENTRY);
    assert.deepEqual(loadChromium({ [PLAYWRIGHT_FROM_ENV]: root }), MARKER);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('an empty value falls back to the default location', () => {
  assert.deepEqual(loadChromium({ [PLAYWRIGHT_FROM_ENV]: '' }), loadChromium({}));
});
