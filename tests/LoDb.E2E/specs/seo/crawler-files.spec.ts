import type { APIRequestContext } from '@playwright/test';
import { readHead } from '../../support/head';
import { expect, test } from '../../support/test';

const OK = 200;
// A part of the English history in the sitemap index: /sitemaps/en/history-1.xml.
const HISTORY_FILE = /^\/sitemaps\/en\/history-\d+\.xml$/;
// The page of a patch's changes, which the history lists before the patch's openers.
const CHANGES_PAGE = /\/changes$/;

function locationsOf(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1] ?? '').pathname);
}

async function locationsAt(request: APIRequestContext, path: string): Promise<string[]> {
  const file = await request.get(path);
  expect(file.status(), path).toBe(OK);
  expect(file.headers()['content-type']).toBe('application/xml; charset=utf-8');
  return locationsOf(await file.text());
}

// The last entity page the English history lists, oldest patch first: an opener of a closed
// state at the newest past patch that opened one.
async function lastOpener(request: APIRequestContext, files: readonly string[]) {
  const history = files.find((path) => HISTORY_FILE.test(path));
  const pages = history === undefined ? [] : await locationsAt(request, history);
  const opener = pages.filter((path) => !CHANGES_PAGE.test(path)).at(-1);
  if (opener === undefined) {
    throw new Error(
      'The history lists no opener of a closed state: index the patches before the latest' +
        ' first (tools/states/index-past-patches.sh)',
    );
  }
  return opener;
}

// Files nginx must hand to the API (server.d/seo.conf): the SSR server knows none of them.
// Their content is the API tests'; here, that each one reaches the API through nginx, and that
// a past patch's page the sitemaps announce is indexed at that URL: the sitemaps read the index
// of states in the API, the head comes from the SSR server, and only the stack joins them
// (docs/produit/seo-une-page-par-etat.md, § 3.3 and § 3.6).
test.describe('crawler files', { tag: '@readonly' }, () => {
  // The head a crawler reads: the server's.
  test.use({ javaScriptEnabled: false });

  test('serves robots.txt, llms.txt and the sitemap index from the API', async ({
    page,
    request,
  }) => {
    const robots = await request.get('/robots.txt');

    expect(robots.status()).toBe(OK);
    expect(robots.headers()['content-type']).toBe('text/plain; charset=utf-8');

    await test.step('serves llms.txt from the API', async () => {
      const llms = await request.get('/llms.txt');

      expect(llms.status()).toBe(OK);
      expect(llms.headers()['content-type']).toBe('text/markdown; charset=utf-8');
    });

    // 503 only while the API has not loaded its index of states, which the stack builds
    // before the API starts (service `states`).
    const files = await test.step('serves the sitemap index from the API', () =>
      locationsAt(request, '/sitemap.xml'));

    await test.step('announces the opener of a closed state at its canonical URL', async () => {
      const opener = await lastOpener(request, files);
      const response = await page.goto(opener);

      expect(response?.status(), opener).toBe(OK);
      const head = await readHead(page);
      expect(head.canonicals.map((href) => new URL(href).pathname)).toEqual([opener]);
    });
  });
});
