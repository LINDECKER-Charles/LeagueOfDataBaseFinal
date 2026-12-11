/**
 * The descriptions a page could give search engines, the richest first and the plainest last
 * (never none): its head keeps the first one a result page shows whole, else the shortest.
 */
export type DescriptionCandidates = readonly [...string[], string];
