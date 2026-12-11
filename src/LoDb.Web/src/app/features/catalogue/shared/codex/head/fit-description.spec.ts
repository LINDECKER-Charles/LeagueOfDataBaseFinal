import { fitDescription } from './fit-description';

const RESULT_PAGE_LENGTH = 160;
const RICH = 'r'.repeat(RESULT_PAGE_LENGTH);
const PLAIN = 'p'.repeat(100);
const SHORT = 's'.repeat(40);

describe('fitDescription', () => {
  it('keeps the richest description a result page shows whole', () => {
    expect(fitDescription([RICH, PLAIN, SHORT], [])).toBe(RICH);
    expect(fitDescription([`${RICH}!`, PLAIN, SHORT], [])).toBe(PLAIN);
  });

  it('counts the lead, which stays first, against the same length', () => {
    const lead = 'l'.repeat(RESULT_PAGE_LENGTH - PLAIN.length - 1);

    expect(fitDescription([RICH, PLAIN, SHORT], [lead])).toBe(`${lead} ${PLAIN}`);
    expect(fitDescription([RICH, PLAIN, SHORT], [`${lead}!`])).toBe(`${lead}! ${SHORT}`);
  });

  it('takes a plainer lead only when no description fits after the richer one', () => {
    const rich = 'l'.repeat(RESULT_PAGE_LENGTH - SHORT.length);
    const plain = 'l'.repeat(RESULT_PAGE_LENGTH - PLAIN.length - 1);

    expect(fitDescription([PLAIN, SHORT], [rich, plain])).toBe(`${plain} ${PLAIN}`);
    expect(fitDescription([PLAIN, SHORT], [plain, 'l'])).toBe(`${plain} ${PLAIN}`);
  });

  it('falls back to the plainest lead and the shortest description when none fits', () => {
    const lead = 'l'.repeat(RESULT_PAGE_LENGTH);

    expect(fitDescription([RICH, SHORT, PLAIN], [`${lead}!`, lead])).toBe(`${lead} ${SHORT}`);
  });
});
