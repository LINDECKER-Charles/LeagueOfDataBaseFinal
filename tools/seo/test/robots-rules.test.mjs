// The rules of the site's real robots.txt, and the Google semantics they depend on.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { parseRobotsRules } from '../robots-rules.mjs';

const SITE = `User-agent: *
Disallow: /admin
Disallow: /api/
Disallow: /v1/
Disallow: /webhooks/
Disallow: /*/account/
Disallow: /*/donate/checkout
Disallow: /*/donate/success
Disallow: /*/donate/cancel
Allow: /

Sitemap: https://league-of-data-base.com/sitemap.xml
`;

describe('site robots.txt', () => {
  const { isDisallowed, disallowPatterns } = parseRobotsRules(SITE);

  for (const path of [
    '/admin', '/admin/logs', '/api/trends', '/v1/champions', '/webhooks/stripe',
    '/en/account/profile', '/fr/donate/checkout', '/fr/donate/success?x=1',
  ]) {
    test(`forbids ${path}`, () => assert.equal(isDisallowed(path), true));
  }

  for (const path of [
    '/', '/en/trends', '/en/champions/Ahri', '/en/donate', '/u/script.js', '/apiary',
    '/en/accounting',
  ]) {
    test(`allows ${path}`, () => assert.equal(isDisallowed(path), false));
  }

  test('lists the disallow patterns only', () => {
    assert.equal(disallowPatterns.length, 8);
    assert.ok(!disallowPatterns.includes('/'));
  });
});

describe('Google semantics', () => {
  test('the longest rule wins', () => {
    const rules = parseRobotsRules('User-agent: *\nDisallow: /a\nAllow: /a/b');
    assert.equal(rules.isDisallowed('/a/c'), true);
    assert.equal(rules.isDisallowed('/a/b/c'), false);
  });

  test('Allow wins a tie', () => {
    const rules = parseRobotsRules('User-agent: *\nDisallow: /x\nAllow: /x');
    assert.equal(rules.isDisallowed('/x'), false);
  });

  test('$ anchors the end', () => {
    const rules = parseRobotsRules('User-agent: *\nDisallow: /*.json$');
    assert.equal(rules.isDisallowed('/a/b.json'), true);
    assert.equal(rules.isDisallowed('/a/b.json?x=1'), false);
  });

  test('an empty Disallow forbids nothing', () => {
    assert.equal(parseRobotsRules('User-agent: *\nDisallow:').isDisallowed('/a'), false);
  });

  test('other groups are ignored, shared groups are merged', () => {
    const rules = parseRobotsRules(
      'User-agent: bot\nDisallow: /bot\n\nUser-agent: a\nUser-agent: *\nDisallow: /star # c',
    );
    assert.equal(rules.isDisallowed('/bot'), false);
    assert.equal(rules.isDisallowed('/star'), true);
  });

  test('regex characters in a rule are literal', () => {
    assert.equal(parseRobotsRules('User-agent: *\nDisallow: /a.b').isDisallowed('/axb'), false);
  });
});
