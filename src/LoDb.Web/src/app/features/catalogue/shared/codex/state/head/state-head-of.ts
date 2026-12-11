import type { CatalogueEntry } from '../../../../../../core/routing/catalogue/catalogue-entry';
import type { SeoPage } from '../../../../../../core/seo/seo-page';
import type { CatalogueTexts } from '../../head/catalogue-texts';
import type { DescriptionCandidates } from '../../head/description-candidates';
import { fitDescription } from '../../head/fit-description';
import type { StatefulDetails } from '../stateful-details';
import { changeSummaryOf } from './change-summary-of';

type StateHead = Pick<Extract<SeoPage, { readonly path: string }>, 'description' | 'titlePatches'>;

/**
 * What the state of a detail adds to its head. The opener of a closed state, the page search
 * engines index for it, names its run of patches after its title ("(patches 11.5.1 to
 * 11.9.1)", instead of its version) and opens its description with what its patch changed,
 * then the richest of the page's descriptions that still fits a result page. Any other page
 * keeps its title and the richest description that fits.
 */
export function stateHeadOf(
  entry: CatalogueEntry<StatefulDetails>,
  texts: CatalogueTexts,
  descriptions: DescriptionCandidates,
): StateHead {
  const state = entry.details.state;
  if (!entry.context.pinned || state === null || state.isOpen || !state.isOpener) {
    return { description: fitDescription(descriptions, null) };
  }
  return {
    description: fitDescription(descriptions, changeSummaryOf(entry, texts)),
    titlePatches: { first: state.openerVersion, last: state.lastVersion ?? state.openerVersion },
  };
}
