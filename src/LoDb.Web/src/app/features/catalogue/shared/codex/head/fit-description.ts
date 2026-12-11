import type { DescriptionCandidates } from './description-candidates';

/**
 * Past this length Google and Bing cut a description on a result page, and Bing reports the
 * pages whose description falls well short of it.
 */
const RESULT_PAGE_LENGTH = 160;

/**
 * The description of a page: after its lead when it has one (what the patch of an opener
 * changed, which always comes first), the richest candidate a result page shows whole, or the
 * shortest one when none fits.
 */
export function fitDescription(candidates: DescriptionCandidates, lead: string | null): string {
  const prefix = lead === null ? '' : `${lead} `;
  const fitting = candidates.find(
    (candidate) => prefix.length + candidate.length <= RESULT_PAGE_LENGTH,
  );
  return `${prefix}${fitting ?? shortestOf(candidates)}`;
}

function shortestOf(candidates: DescriptionCandidates): string {
  return candidates.reduce((shortest, candidate) =>
    candidate.length < shortest.length ? candidate : shortest,
  );
}
