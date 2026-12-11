import { fitDescription } from './fit-description';

const RESULT_PAGE_LENGTH = 160;
const RICH = 'r'.repeat(RESULT_PAGE_LENGTH);
const PLAIN = 'p'.repeat(100);
const SHORT = 's'.repeat(40);

describe('fitDescription', () => {
  it('keeps the richest description a result page shows whole', () => {
    expect(fitDescription([RICH, PLAIN, SHORT], null)).toBe(RICH);
    expect(fitDescription([`${RICH}!`, PLAIN, SHORT], null)).toBe(PLAIN);
  });

  it('counts the lead, which stays first, against the same length', () => {
    const lead = 'l'.repeat(RESULT_PAGE_LENGTH - PLAIN.length - 1);

    expect(fitDescription([RICH, PLAIN, SHORT], lead)).toBe(`${lead} ${PLAIN}`);
    expect(fitDescription([RICH, PLAIN, SHORT], `${lead}!`)).toBe(`${lead}! ${SHORT}`);
  });

  it('falls back to the shortest description when none fits', () => {
    const lead = 'l'.repeat(RESULT_PAGE_LENGTH);

    expect(fitDescription([RICH, SHORT, PLAIN], lead)).toBe(`${lead} ${SHORT}`);
  });
});
