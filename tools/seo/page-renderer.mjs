// Loads one page twice: without JavaScript (the head the server wrote) and in Chromium as
// Google's renderer does (user agent, and a 499 for what robots.txt forbids).
import { BLOCK_MODES } from './cli-options.mjs';
import { isBeacon } from './beacons.mjs';
import { snapshot } from './head-reader.mjs';

// Googlebot smartphone; the Chrome token follows the evergreen renderer.
export const CRAWLER_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36 ' +
  '(compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const VIEWPORT = { width: 412, height: 915 };
// Blocked: page.route does not see what a service worker answers, and Google runs none.
const SERVICE_WORKERS = 'block';
// Google answers a request that robots.txt forbids with this synthetic status.
const BLOCKED_STATUS = 499;
const SETTLE_DELAY_MS = 2500;
const CONSOLE_ERROR_LIMIT = 4;
const MESSAGE_LIMIT = 200;

const clip = (text) => String(text).slice(0, MESSAGE_LIMIT);

async function readServed(browser, url) {
  const context = await browser.newContext({
    userAgent: CRAWLER_USER_AGENT,
    javaScriptEnabled: false,
    viewport: VIEWPORT,
    serviceWorkers: SERVICE_WORKERS,
  });
  try {
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    return {
      status: response?.status() ?? 0,
      source: response?.headers()['x-lodb-source'] ?? null,
      ...(await snapshot(page)),
    };
  } finally {
    await context.close();
  }
}

async function readRendered(browser, { origin, url, rules, block }) {
  const context = await browser.newContext({
    userAgent: CRAWLER_USER_AGENT,
    viewport: VIEWPORT,
    isMobile: true,
    serviceWorkers: SERVICE_WORKERS,
  });
  const blocked = new Set();
  const errors = [];
  let beacons = 0;
  try {
    const page = await context.newPage();
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(clip(message.text()));
    });
    page.on('pageerror', (error) => errors.push(`pageerror ${clip(error)}`));
    await page.route((target) => isBeacon(target.pathname), (route) => {
      beacons += 1;
      return route.abort();
    });
    const isForbidden = (target) =>
      target.origin === origin && rules.isDisallowed(target.pathname + target.search);
    await page.route(isForbidden, (route) => {
      const target = new URL(route.request().url());
      blocked.add(target.pathname);
      return block === BLOCK_MODES.ABORT
        ? route.abort()
        : route.fulfill({ status: BLOCKED_STATUS, body: '' });
    });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(SETTLE_DELAY_MS);
    return {
      ...(await snapshot(page)),
      beacons,
      blocked: [...blocked],
      errors: errors.slice(0, CONSOLE_ERROR_LIMIT),
    };
  } finally {
    await context.close();
  }
}

// A page that cannot be navigated (timeout, net::ERR_...) is a result, not a crash: the
// run goes on with the next page.
export async function renderPage(browser, { origin, path, rules, block }) {
  const url = origin + path;
  try {
    const served = await readServed(browser, url);
    const rendered = await readRendered(browser, { origin, url, rules, block });
    return { path, served, rendered };
  } catch (error) {
    return { path, error: clip(String(error?.message ?? error).split('\n')[0]) };
  }
}
