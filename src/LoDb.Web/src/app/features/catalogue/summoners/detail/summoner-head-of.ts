import type { SummonerDetails } from '../../../../core/api/generated/models/summoner-details';
import { summonerSpellJsonLd } from '../../../../core/seo/json-ld/game/summoner-spell-json-ld';
import type { CatalogueEntry } from '../../../../core/routing/catalogue/catalogue-entry';
import { previewImage } from '../../../../core/seo/images/preview-image';
import type { SeoPage } from '../../../../core/seo/seo-page';
import type { CatalogueTexts } from '../../shared/codex/head/catalogue-texts';
import type { DescriptionCandidates } from '../../shared/codex/head/description-candidates';
import { detailTrail } from '../../shared/codex/head/detail-trail';
import { stateHeadOf } from '../../shared/codex/state/head/state-head-of';

// The level that unlocks a spell is what players search it by ("barrier level"): the richest
// description states it, unless Data Dragon gives the spell no level; the shortest only names
// the spell, for an opener whose changes leave little room.
function descriptionsOf(
  entry: CatalogueEntry<SummonerDetails>,
  texts: CatalogueTexts,
  name: string,
): DescriptionCandidates {
  const version = entry.context.version;
  const level = entry.details.profile.summonerLevel;
  const plain = texts.seo('summoner.detail.description', { name, version });
  const short = texts.seo('summoner.detail.description_short', { name, version });
  return level
    ? [texts.seo('summoner.detail.description_unlocked', { name, level, version }), plain, short]
    : [plain, short];
}

/**
 * The head of a summoner spell page. A LoL Classic twin shares its name with the current
 * spell, so its edition is part of the name its title, description and structured data give
 * it: the two pages never read as duplicates.
 */
export function summonerHeadOf(
  entry: CatalogueEntry<SummonerDetails>,
  texts: CatalogueTexts,
): SeoPage {
  const { context, details } = entry;
  const card = details.profile;
  const edition = card.edition === 'classic' ? ` (${texts.main('edition.classic')})` : '';
  const name = `${card.name}${edition}`;
  const trail = {
    locale: context.locale,
    homeName: texts.main('header.navigation.home'),
    listName: texts.main('header.navigation.summoner'),
    listPath: 'summoners',
    name,
  };
  return {
    title: texts.seo('summoner.detail.title', { name }),
    ...stateHeadOf(entry, texts, descriptionsOf(entry, texts, name)),
    locale: context.locale,
    path: details.canonicalPath,
    version: context.pinned ? context.version : null,
    canonical: details.canonical,
    image: previewImage('summoners'),
    jsonLd: (urls) => [
      detailTrail(trail, urls),
      summonerSpellJsonLd({ ...details, profile: { ...card, name } }, urls),
    ],
  };
}
