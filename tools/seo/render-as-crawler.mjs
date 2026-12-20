// Renders pages of a deployed site the way Google's renderer does, to check what a crawler
// really indexes after hydration against the head the server wrote. Playwright's
// route.abort() (status 0) is not what Google does: it answers 499 to a request robots.txt
// forbids, which is how /trends once turned into the error page for Google only.
// Exit code: 0 all pages fine, 1 a page differs, errors or is not indexable, 2 usage or setup
// error.
import { UsageError, USAGE, parseOptions } from './cli-options.mjs';
import { INSTALL_HINT, loadChromium } from './playwright-loader.mjs';
import { renderPage } from './page-renderer.mjs';
import { formatResult, isOk } from './report.mjs';
import { parseRobotsRules } from './robots-rules.mjs';

const EXIT = { OK: 0, DIFF: 1, USAGE: 2 };
// Politeness towards production: one page at a time, with a pause between two.
const PAUSE_BETWEEN_PAGES_MS = 1000;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The environment is not usable (site unreachable, no browser): exit 2, one line, no stack.
class SetupError extends Error {}

const oneLine = (error) => String(error?.message ?? error).split('\n')[0];

async function fetchRules(origin) {
  let response;
  try {
    response = await fetch(`${origin}/robots.txt`);
  } catch (error) {
    throw new SetupError(`${origin}/robots.txt unreachable: ${oneLine(error.cause ?? error)}`);
  }
  if (!response.ok) throw new SetupError(`${origin}/robots.txt answered ${response.status}`);
  return parseRobotsRules(await response.text());
}

async function launchBrowser(chromium) {
  try {
    return await chromium.launch();
  } catch (error) {
    throw new SetupError(`cannot launch the browser: ${oneLine(error)}`);
  }
}

async function run(options, chromium) {
  const rules = await fetchRules(options.origin);
  console.log(`robots.txt disallows: ${rules.disallowPatterns.join(' ') || '(nothing)'}`);
  const browser = await launchBrowser(chromium);
  const results = [];
  try {
    for (const [index, path] of options.paths.entries()) {
      if (index > 0) await pause(PAUSE_BETWEEN_PAGES_MS);
      const result = await renderPage(browser, { ...options, path, rules });
      console.log(formatResult(result));
      results.push(result);
    }
  } finally {
    await browser.close();
  }
  return results.every(isOk) ? EXIT.OK : EXIT.DIFF;
}

async function main() {
  try {
    const options = parseOptions(process.argv.slice(2));
    const chromium = loadChromium();
    if (chromium === null) {
      console.error(INSTALL_HINT);
      return EXIT.USAGE;
    }
    return await run(options, chromium);
  } catch (error) {
    if (error instanceof SetupError) {
      console.error(error.message);
      return EXIT.USAGE;
    }
    if (!(error instanceof UsageError)) throw error;
    console.error(`${error.message}\n${USAGE}`);
    return EXIT.USAGE;
  }
}

process.exitCode = await main();
