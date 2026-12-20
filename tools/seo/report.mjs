// Verdict and printable lines for one rendered page.
const INDEXABLE = 'index, follow';
const TITLE_PREVIEW_LENGTH = 70;

export const VERDICTS = Object.freeze({ OK: 'OK', DIFF: 'DIFF', ERROR: 'ERROR' });

export function judge(result) {
  if (result.error !== undefined) return VERDICTS.ERROR;
  const { served, rendered } = result;
  const same =
    rendered.robots === served.robots &&
    String(rendered.canonical) === String(served.canonical) &&
    rendered.title === served.title;
  return same && rendered.robots === INDEXABLE ? VERDICTS.OK : VERDICTS.DIFF;
}

export const isOk = (result) => judge(result) === VERDICTS.OK;

const describe = (head) =>
  `robots=${head.robots} canon=${head.canonical} ` +
  `title="${head.title.slice(0, TITLE_PREVIEW_LENGTH)}" hreflang=${head.hreflang} ` +
  `ld=${head.jsonLd} h1=${JSON.stringify(head.h1)} words=${head.words} links=${head.links}`;

export function formatResult(result) {
  const { path, served, rendered } = result;
  if (result.error !== undefined) return `${VERDICTS.ERROR}  ${path}  ${result.error}`;
  const lines = [
    `${judge(result)}  ${path}  [${served.status} ${served.source ?? '-'}] ` +
      `beacons-aborted=${rendered.beacons} blocked=${rendered.blocked.join(',') || '-'}`,
    `   served  : ${describe(served)}`,
    `   rendered: ${describe(rendered)}`,
  ];
  if (rendered.errors.length > 0) lines.push(`   errors  : ${rendered.errors.join(' | ')}`);
  return lines.join('\n');
}
