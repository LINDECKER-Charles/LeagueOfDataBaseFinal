import type { DescriptionCandidates } from './description-candidates';

/**
 * Past this length Google and Bing cut a description on a result page, and Bing reports the
 * pages whose description falls well short of it.
 */
const RESULT_PAGE_LENGTH = 160;

/**
 * The description of a page: its lead when it has one (what the patch of an opener changed,
 * which always comes first), then the richest candidate a result page shows whole. Leads come
 * richest first too: a plainer one is taken only when no candidate fits after a richer one, and
 * when none fits after the plainest, the plainest lead and the shortest candidate.
 */
export function fitDescription(
  candidates: DescriptionCandidates,
  leads: readonly string[],
): string {
  const prefixes = leads.length === 0 ? [''] : leads.map((lead) => `${lead} `);
  const fitted = prefixes
    .map((prefix) => fittedAfter(prefix, candidates))
    .find((description) => description !== null);
  return fitted ?? `${prefixes.at(-1) ?? ''}${shortestOf(candidates)}`;
}

// The richest candidate a result page shows whole after the prefix, prefix included.
function fittedAfter(prefix: string, candidates: DescriptionCandidates): string | null {
  const fitting = candidates.find(
    (candidate) => prefix.length + candidate.length <= RESULT_PAGE_LENGTH,
  );
  return fitting === undefined ? null : `${prefix}${fitting}`;
}

function shortestOf(candidates: DescriptionCandidates): string {
  return candidates.reduce((shortest, candidate) =>
    candidate.length < shortest.length ? candidate : shortest,
  );
}
