// What a crawler indexes from a page: the head and the main content. `readHead` runs inside
// the page (page.evaluate serializes it), so it must not reference anything outside itself.
const H1_PREVIEW_LENGTH = 60;

function readHead(h1PreviewLength) {
  const content = (selector) =>
    document.head.querySelector(selector)?.getAttribute('content') ?? null;
  const count = (selector) => document.head.querySelectorAll(selector).length;
  const links = document.querySelectorAll('a[href^="/"]');
  return {
    title: document.title,
    robots: content('meta[name="robots"]'),
    canonical: [...document.head.querySelectorAll('link[rel="canonical"]')]
      .map((link) => link.getAttribute('href')),
    hreflang: count('link[rel="alternate"][hreflang]'),
    jsonLd: count('script[type="application/ld+json"]'),
    h1: [...document.querySelectorAll('h1')]
      .map((heading) => heading.textContent.trim().slice(0, h1PreviewLength)),
    words: (document.querySelector('main')?.innerText ?? '').split(/\s+/).filter(Boolean).length,
    links: new Set([...links].map((link) => link.getAttribute('href'))).size,
  };
}

export const snapshot = (page) => page.evaluate(readHead, H1_PREVIEW_LENGTH);
