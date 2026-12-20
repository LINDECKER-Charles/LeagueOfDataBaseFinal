// The command line: defaults, the 60 paths ceiling and the usage errors.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DEFAULT_ORIGIN, MAX_PATHS, UsageError, parseOptions } from '../cli-options.mjs';

describe('parseOptions', () => {
  test('defaults to production and the 499 answer', () => {
    const options = parseOptions(['/en/trends']);
    assert.deepEqual(options, { origin: DEFAULT_ORIGIN, block: '499', paths: ['/en/trends'] });
  });

  test('reads origin and block, trimming the trailing slash', () => {
    const args = ['--origin', 'http://localhost:18080/', '--block', 'abort', '/'];
    const options = parseOptions(args);
    assert.equal(options.origin, 'http://localhost:18080');
    assert.equal(options.block, 'abort');
  });

  const normalized = [
    ['https://League-Of-Data-Base.com', 'https://league-of-data-base.com'],
    ['https://example.com:443', 'https://example.com'],
    ['http://example.com:80/', 'http://example.com'],
    ['http://localhost:18080///', 'http://localhost:18080'],
  ];
  for (const [value, expected] of normalized) {
    test(`normalizes origin ${value}`, () => {
      assert.equal(parseOptions(['--origin', value, '/']).origin, expected);
    });
  }

  for (const value of ['not a url', 'example.com', 'ftp://example.com']) {
    test(`refuses origin ${JSON.stringify(value)}`, () => {
      assert.throws(() => parseOptions(['--origin', value, '/']), UsageError);
    });
  }

  test('refuses more than the ceiling', () => {
    const paths = Array.from({ length: MAX_PATHS + 1 }, (_, index) => `/p${index}`);
    assert.throws(() => parseOptions(paths), UsageError);
    assert.doesNotThrow(() => parseOptions(paths.slice(1)));
  });

  const invalid = [[], ['en/trends'], ['--block', 'x', '/'], ['--nope', '/'], ['/', '--origin']];
  for (const args of invalid) {
    test(`refuses ${JSON.stringify(args)}`, () => {
      assert.throws(() => parseOptions(args), UsageError);
    });
  }
});
