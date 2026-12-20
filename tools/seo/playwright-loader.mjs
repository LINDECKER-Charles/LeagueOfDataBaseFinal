// Playwright is not a dependency of tools/: it lives in the E2E project. Resolving it from
// there keeps tools/ free of a second copy and of a browser download.
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLAYWRIGHT_FROM_ENV = 'LODB_PLAYWRIGHT_FROM';
const REPOSITORY_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));

export const INSTALL_HINT = `Playwright not found. Install it where the E2E suite keeps it:
  npm ci --prefix tests/LoDb.E2E
  npx --prefix tests/LoDb.E2E playwright install chromium
To use another install, set ${PLAYWRIGHT_FROM_ENV} to a directory holding its node_modules.`;

/** @returns {import('@playwright/test').BrowserType | null} Chromium, or null if absent. */
export function loadChromium(env = process.env) {
  const directory = env[PLAYWRIGHT_FROM_ENV] || join(REPOSITORY_ROOT, 'tests', 'LoDb.E2E');
  try {
    return createRequire(join(directory, 'package.json'))('@playwright/test').chromium;
  } catch {
    return null;
  }
}
