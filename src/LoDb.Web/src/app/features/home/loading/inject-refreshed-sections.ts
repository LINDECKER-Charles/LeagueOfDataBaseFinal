import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, type Signal, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { ResourceType } from '../../../core/api/generated/models/resource-type';
import { ApiMeta } from '../../../core/api/meta/api-meta';
import type { HomeData } from '../data/home-data';
import type { Previews } from '../data/previews';
import { injectPreviewsFetcher } from './inject-previews-fetcher';
import { linkMakerOf } from './link-maker-of';
import { sectionsOf } from './sections-of';

type Sections = HomeData['sections'];

// A preview the second read did not bring keeps the section the route resolved. A crawler
// that obeys `robots.txt` (`Disallow: /api/`) reads none of the four: its render would
// otherwise empty the sections the server had filled, on the very page every link lands on.
function keepingUnread(resolved: Sections, read: Sections, previews: Previews): Sections {
  const sectionOf = (resource: ResourceType) =>
    previews[resource] === null ? resolved[resource] : read[resource];
  return {
    champions: sectionOf('champions'),
    items: sectionOf('items'),
    runes: sectionOf('runes'),
    summoners: sectionOf('summoners'),
  };
}

/**
 * The sections of the home, read once more in the browser when the route resolved some whose
 * images were still pending: after the delay the API asked for, and once per resolution, so
 * a cold version's placeholders fill in without a reload and without a polling loop, as the
 * catalogue lists do. The server renders what it resolved, and a section whose second read
 * fails stays as resolved.
 */
export function injectRefreshedSections(data: Signal<HomeData>): Signal<Sections> {
  const fetchPreviews = injectPreviewsFetcher();
  const meta$ = inject(ApiMeta).meta();
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  const refreshed = signal<{ readonly from: HomeData; readonly sections: Sections } | null>(null);
  effect((onCleanup) => {
    const home = data();
    const { context, retryAfterMs } = home;
    if (!isBrowser || context === null || retryAfterMs === null) {
      return;
    }
    const timer = setTimeout(async () => {
      const [meta, fetched] = await Promise.all([firstValueFrom(meta$), fetchPreviews(context)]);
      const read = sectionsOf(fetched.previews, linkMakerOf(context, meta));
      const sections = keepingUnread(home.sections, read, fetched.previews);
      refreshed.set({ from: home, sections });
    }, retryAfterMs);
    onCleanup(() => clearTimeout(timer));
  });
  // A later resolution (another version, another locale) drops what an earlier one read.
  return computed(() => {
    const current = refreshed();
    const home = data();
    return current?.from === home ? current.sections : home.sections;
  });
}
