// Which requests count as audience beacons.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBeacon } from '../beacons.mjs';

test('matches the Umami prefix and the in-house page-view beacon', () => {
  for (const path of ['/u/script.js', '/u/api/send', '/api/analytics/view']) {
    assert.equal(isBeacon(path), true, path);
  }
});

test('leaves every other path alone', () => {
  for (const path of ['/en/u/x', '/api/analytics/views', '/api/trends', '/en/trends', '/u']) {
    assert.equal(isBeacon(path), false, path);
  }
});
