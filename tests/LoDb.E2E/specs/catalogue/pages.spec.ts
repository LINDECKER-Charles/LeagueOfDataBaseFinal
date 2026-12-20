import { expect, test } from '../../support/test';

// Any of the four lists would do: items has the most entries, so it always pages.
const LIST = '/en/items';
const INDEX_LINK = 'lodb-page-index a';
// The status Google's renderer gives a request robots.txt forbids, where another browser
// reports no answer at all (docs/architecture/pieges.md).
const GOOGLE_RENDERER_BLOCKED = 499;

// The browser's read of the whole list: the page the URL names comes with the server's HTML.
function isWholeRead({ pathname, searchParams }: URL): boolean {
  return /^\/api\/catalog\/[^/]+\/[^/]+\/items$/.test(pathname) && !searchParams.has('page');
}

// The index of pages is how a crawler reaches the entries past the first page. It obeys
// robots.txt (`Disallow: /api/`), so it never reads the whole list, and it indexes the page as
// the browser leaves it: the links the server rendered must outlive the hydration. Only a
// real browser on the stack runs it; the index itself is list.spec.ts's.
test.describe('catalogue pages', { tag: '@readonly' }, () => {
  test('keeps a link to every page for a renderer that blocks the whole list', async ({
    page,
  }) => {
    let cut = 0;
    await page.route(isWholeRead, (route) => {
      cut += 1;
      return route.fulfill({ status: GOOGLE_RENDERER_BLOCKED, body: '' });
    });

    await page.goto(`${LIST}?page=2`);
    await expect.poll(() => cut).toBeGreaterThan(0);
    await page.waitForLoadState('networkidle');

    const hrefs = await page
      .locator(INDEX_LINK)
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(hrefs.slice(0, 3)).toEqual([LIST, `${LIST}?page=2`, `${LIST}?page=3`]);
    await expect(page.locator(`${INDEX_LINK}[aria-current=page]`)).toHaveText('2');
  });
});
