import { SITE_IDENTITY } from '../site-identity';
import type { SeoPage } from '../seo-page';
import type { SeoTexts } from './seo-texts';

const SITE_SEPARATOR = ' — ';
const ACCOUNT_SEPARATOR = ' · ';
const ADMIN_SUFFIX = ' · Admin · LODB';
/** Past this length Bing reports a title as too long, and result pages cut it. */
const RESULT_TITLE_LENGTH = 70;

/**
 * The document title. A pinned version weaves its patch into the title, so a past page never
 * shares a title with the latest one, in a tab as in a search result. A site page ends with
 * the site's name when the whole still fits a result page; the page's own words come first.
 */
export function pageTitle(page: SeoPage, texts: SeoTexts): string {
  const title = page.title.trim();
  const format = page.titleFormat ?? (page.kind === 'private' ? 'account' : 'site');
  switch (format) {
    case 'raw':
      return title;
    case 'admin':
      return `${title}${ADMIN_SUFFIX}`;
    case 'account':
      return `${title}${ACCOUNT_SEPARATOR}${texts.siteTitle}`;
    case 'site': {
      const versioned = [title, texts.versionedSuffix ?? ''].join(' ').trim();
      if (versioned === '') {
        return SITE_IDENTITY.name;
      }
      const branded = `${versioned}${SITE_SEPARATOR}${SITE_IDENTITY.name}`;
      return branded.length <= RESULT_TITLE_LENGTH ? branded : versioned;
    }
  }
}
