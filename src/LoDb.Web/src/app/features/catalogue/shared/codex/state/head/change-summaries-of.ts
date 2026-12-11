import type { CatalogueEntry } from '../../../../../../core/routing/catalogue/catalogue-entry';
import type { CatalogueTexts } from '../../head/catalogue-texts';
import { fieldLabelsOf } from '../labels/field-labels-of';
import { listOf } from '../labels/list-of';
import type { StatefulDetails } from '../stateful-details';

/** The fields a description names at most, before its ellipsis. */
const MAX_LABELS = 3;

/**
 * What the patch of a state's opener did to the entity, opening its description: the first
 * fields it changed ("Changed in patch 11.5.1: Health, Armor, Q cooldown…"), or that the
 * entity is new or back. Its blocks, the history and the patch's page name the same fields.
 * Richest first: the same summary naming one field fewer each time follows, for a description
 * that the fuller one would push past a result page. None for a page that opens no state, a
 * state opened at the start of the index (compared to nothing), or a change without a field
 * to name.
 */
export function changeSummariesOf(
  entry: CatalogueEntry<StatefulDetails>,
  texts: CatalogueTexts,
): readonly string[] {
  const { context, details } = entry;
  const state = details.state;
  if (state === null || !state.isOpener || state.kind === 'baseline') {
    return [];
  }
  const version = state.openerVersion;
  if (state.kind !== 'changed') {
    return [texts.seo(`state.summary_${state.kind}`, { version })];
  }
  const translate = (key: string, params?: Readonly<Record<string, unknown>>) =>
    texts.main(key, params);
  const labels = fieldLabelsOf(details.changes?.fields ?? state.changedFields, translate);
  const named = Math.min(labels.length, MAX_LABELS);
  return Array.from({ length: named }, (_, fewer) => {
    const shown = labels.slice(0, named - fewer);
    const key = shown.length < labels.length ? 'state.summary_more' : 'state.summary';
    return texts.seo(key, { version, fields: listOf(context.locale, shown) });
  });
}
