import type { ChampionDetails } from '../../../../core/api/generated/models/champion-details';
import type { CatalogueEntry } from '../../../../core/routing/catalogue/catalogue-entry';
import type { CatalogueTexts } from '../../shared/codex/head/catalogue-texts';
import type { DescriptionCandidates } from '../../shared/codex/head/description-candidates';
import { listOf } from '../../shared/codex/state/labels/list-of';
import { CHAMPION_ROLES } from '../list/champion-roles';

/**
 * The descriptions of a champion page, the richest first. Players search a champion by its
 * name and its title (in Simplified Chinese, Data Dragon's title is the champion's own name)
 * as much as by its role, and in some locales by its abilities: the richest names its passive
 * and spells, the next its title and roles, the shortest its name alone, which also stands in
 * when Data Dragon gives the champion no title or no role Riot lists.
 */
export function championDescriptionsOf(
  entry: CatalogueEntry<ChampionDetails>,
  texts: CatalogueTexts,
): DescriptionCandidates {
  const { context, details } = entry;
  const { name, title, tags } = details.profile;
  const version = context.version;
  const short = texts.seo('champion.detail.description_short', { name, version });
  // Data Dragon lists the main role first.
  const roles = tags
    .filter((tag) => CHAMPION_ROLES.includes(tag))
    .map((role) => texts.main(`facet.champion.roles.${role.toLowerCase()}`));
  if (title.trim() === '' || roles.length === 0) {
    return [short];
  }
  const identity = { name, title, roles: listOf(context.locale, roles), version };
  const plain = texts.seo('champion.detail.description', identity);
  const abilities = details.abilities.map((ability) => ability.name).filter(isNamed);
  if (abilities.length === 0) {
    return [plain, short];
  }
  const listed = listOf(context.locale, abilities);
  return [
    texts.seo('champion.detail.description_abilities', { ...identity, abilities: listed }),
    plain,
    short,
  ];
}

function isNamed(name: string): boolean {
  return name.trim() !== '';
}
