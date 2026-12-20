// Reads the "User-agent: *" group of a robots.txt with Google's matching semantics, the ones
// this site relies on: prefix match, "*" wildcard, "$" end anchor, the longest rule wins
// and Allow wins a tie. The rules come from the deployed file, never from a copy kept here,
// so the tool follows the file it is meant to check.
const ANY_AGENT = '*';
const END_ANCHOR = '$';

const escapeRegExp = (text) => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

function toMatcher(pattern) {
  const isAnchored = pattern.endsWith(END_ANCHOR);
  const body = isAnchored ? pattern.slice(0, -END_ANCHOR.length) : pattern;
  const source = body.split('*').map(escapeRegExp).join('.*');
  return new RegExp(`^${source}${isAnchored ? '$' : ''}`);
}

function readDirectives(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*/, '').trim())
    .map((line) => /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line))
    .filter(Boolean)
    .map(([, name, value]) => ({ name: name.toLowerCase(), value: value.trim() }));
}

/** Rules of every group that names "*" (consecutive User-agent lines share one group). */
function collectRules(directives) {
  const rules = [];
  let agents = [];
  let isReadingAgents = false;
  for (const { name, value } of directives) {
    if (name === 'user-agent') {
      agents = isReadingAgents ? [...agents, value] : [value];
      isReadingAgents = true;
      continue;
    }
    isReadingAgents = false;
    const isRule = name === 'allow' || name === 'disallow';
    if (isRule && value !== '' && agents.includes(ANY_AGENT)) {
      rules.push({ isAllow: name === 'allow', pattern: value, matcher: toMatcher(value) });
    }
  }
  return rules;
}

/**
 * @param {string} text robots.txt content
 * @returns {{ isDisallowed: (pathAndQuery: string) => boolean, disallowPatterns: string[] }}
 */
export function parseRobotsRules(text) {
  const rules = collectRules(readDirectives(text));
  const isDisallowed = (pathAndQuery) => {
    const matching = rules.filter((rule) => rule.matcher.test(pathAndQuery));
    if (matching.length === 0) return false;
    const best = matching.reduce((winner, rule) => {
      if (rule.pattern.length !== winner.pattern.length) {
        return rule.pattern.length > winner.pattern.length ? rule : winner;
      }
      return rule.isAllow ? rule : winner;
    });
    return !best.isAllow;
  };
  const disallowPatterns = rules.filter((rule) => !rule.isAllow).map((rule) => rule.pattern);
  return { isDisallowed, disallowPatterns };
}
