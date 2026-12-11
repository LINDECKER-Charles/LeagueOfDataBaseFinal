import type { RuneTreeDetails } from '../../../../core/api/generated/models/rune-tree-details';
import { runePathJsonLd } from '../../../../core/seo/json-ld/game/rune-path-json-ld';
import type { CatalogueEntry } from '../../../../core/routing/catalogue/catalogue-entry';
import { previewImage } from '../../../../core/seo/images/preview-image';
import type { SeoPage } from '../../../../core/seo/seo-page';
import type { CatalogueTexts } from '../../shared/codex/head/catalogue-texts';
import type { DescriptionCandidates } from '../../shared/codex/head/description-candidates';
import { detailTrail } from '../../shared/codex/head/detail-trail';
import { stateHeadOf } from '../../shared/codex/state/head/state-head-of';
import { listOf } from '../../shared/codex/state/labels/list-of';

/** The row of a path's keystones, the first of its slots. */
const KEYSTONE_SLOT = 'keystone';

// Players search a rune path by its keystones: the richest description names them, the plain
// one stands in when they do not fit or when the path lists none.
function descriptionsOf(
  entry: CatalogueEntry<RuneTreeDetails>,
  texts: CatalogueTexts,
): DescriptionCandidates {
  const { context, details } = entry;
  const name = details.profile.name;
  const version = context.version;
  const plain = texts.seo('rune.detail.description', { name, version });
  const keystones = details.slots.find((row) => row.slot === KEYSTONE_SLOT)?.runes ?? [];
  if (keystones.length === 0) {
    return [plain];
  }
  const listed = listOf(
    context.locale,
    keystones.map((rune) => rune.name),
  );
  return [
    texts.seo('rune.detail.description_keystones', { name, keystones: listed, version }),
    plain,
  ];
}

/** The head of a rune path page; its preview is the path's own mark, as on the legacy site. */
export function runeHeadOf(entry: CatalogueEntry<RuneTreeDetails>, texts: CatalogueTexts): SeoPage {
  const { context, details } = entry;
  const { name, image } = details.profile;
  const trail = {
    locale: context.locale,
    homeName: texts.main('header.navigation.home'),
    listName: texts.main('header.navigation.runes'),
    listPath: 'runes',
    name,
  };
  return {
    title: texts.seo('rune.detail.title', { name }),
    ...stateHeadOf(entry, texts, descriptionsOf(entry, texts)),
    locale: context.locale,
    path: details.canonicalPath,
    version: context.pinned ? context.version : null,
    canonical: details.canonical,
    image: image.status === 'present' && image.url ? image.url : previewImage('runes'),
    jsonLd: (urls) => [detailTrail(trail, urls), runePathJsonLd(details, urls)],
  };
}
