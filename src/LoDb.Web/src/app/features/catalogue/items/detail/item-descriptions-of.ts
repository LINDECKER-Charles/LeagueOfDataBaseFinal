import type { ItemDetails } from '../../../../core/api/generated/models/item-details';
import type { CatalogueEntry } from '../../../../core/routing/catalogue/catalogue-entry';
import type { CatalogueTexts } from '../../shared/codex/head/catalogue-texts';
import type { DescriptionCandidates } from '../../shared/codex/head/description-candidates';
import { formatItemStat } from '../stats/format-item-stat';

/** The stats a description names at most: the first rows of the block, in display order. */
const MAX_STATS = 3;

/**
 * The descriptions of an item page, the richest first. Players search an item by its price
 * and its stats ("elixir of sorcery 50 ability power 500 gold"): the richest states both,
 * the next ones fewer stats, then the price alone, the shortest neither. An item that cannot
 * be bought states no price, one without a stat block (a consumable, an Arena item) no stats.
 */
export function itemDescriptionsOf(
  entry: CatalogueEntry<ItemDetails>,
  texts: CatalogueTexts,
  name: string,
): DescriptionCandidates {
  const { context, details } = entry;
  const gold = details.profile.gold;
  const isPriced = gold.isPurchasable && gold.total > 0;
  const version = context.version;
  const params = isPriced ? { name, gold: gold.total, version } : { name, version };
  const key = isPriced ? 'item.detail.description_full' : 'item.detail.description_stats';
  const list = new Intl.ListFormat(context.locale, { type: 'conjunction', style: 'long' });
  const stats = statPhrasesOf(details, texts);
  const withStats = stats.map((_, dropped) =>
    texts.seo(key, { ...params, stats: list.format(stats.slice(0, stats.length - dropped)) }),
  );
  return [
    ...withStats,
    texts.seo(isPriced ? 'item.detail.description_priced' : 'item.detail.description', params),
    texts.seo('item.detail.description_short', { name, version }),
  ];
}

// Each stat as its row shows it (+50) beside its label, in the order the locale reads them.
function statPhrasesOf(details: ItemDetails, texts: CatalogueTexts): string[] {
  return details.profile.stats.slice(0, MAX_STATS).map((row) =>
    texts.seo('item.detail.stat', {
      value: formatItemStat(row),
      label: texts.main(`stat.${row.stat}`),
    }),
  );
}
