// Command line of render-as-crawler: origin, blocking mode and the page paths to render.
export const DEFAULT_ORIGIN = 'https://league-of-data-base.com';
export const MAX_PATHS = 60;
export const BLOCK_MODES = Object.freeze({ STATUS_499: '499', ABORT: 'abort' });

export const USAGE = `Usage: node tools/seo/render-as-crawler.mjs [--origin <url>] \
[--block 499|abort] <path> [<path>...]
  --origin  site to render (default ${DEFAULT_ORIGIN})
  --block   answer to a request robots.txt forbids: 499 like Google (default) or abort
  <path>    at most ${MAX_PATHS}, each starting with "/" (example: /en/trends)`;

export class UsageError extends Error {}

// Normalized once (lower-case host, default port dropped, no trailing slash) so that the
// same-origin test on requests compares like with like.
function normalizeOrigin(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new UsageError('--origin must be an origin such as https://example.com');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new UsageError('--origin must be an http or https origin');
  }
  return url.origin;
}

function readValue(args, index, flag) {
  const value = args[index + 1];
  if (value === undefined || value.startsWith('--')) {
    throw new UsageError(`${flag} needs a value`);
  }
  return value;
}

export function parseOptions(args) {
  const options = { origin: DEFAULT_ORIGIN, block: BLOCK_MODES.STATUS_499, paths: [] };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--origin') {
      options.origin = normalizeOrigin(readValue(args, index, arg));
      index += 1;
    } else if (arg === '--block') {
      options.block = readValue(args, index, arg);
      index += 1;
    } else if (arg.startsWith('--')) {
      throw new UsageError(`unknown option ${arg}`);
    } else {
      options.paths.push(arg);
    }
  }
  return validate(options);
}

function validate(options) {
  if (!Object.values(BLOCK_MODES).includes(options.block)) {
    throw new UsageError(`--block must be ${Object.values(BLOCK_MODES).join(' or ')}`);
  }
  if (options.paths.length === 0) throw new UsageError('no path given');
  if (options.paths.length > MAX_PATHS) {
    throw new UsageError(`at most ${MAX_PATHS} paths per run (got ${options.paths.length})`);
  }
  const bad = options.paths.find((path) => !path.startsWith('/'));
  if (bad !== undefined) throw new UsageError(`path must start with "/": ${bad}`);
  return options;
}
