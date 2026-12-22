// Boots the built nginx image in front of a page store that has several addresses, as the real
// one, and fails now and then (ADR 0011, amendment of 2026-12-22): a page the store did not
// answer in time comes from the SSR server, and the next ones still come from the store, while
// each worker may hold the connections that wait for it. Needs Docker and the image's tag in
// LODB_NGINX_IMAGE (tools/nginx/README.md); skipped without it.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { send } from '../../lib/client.mjs';
import { startStack } from '../../lib/stack.mjs';

const IMAGE = process.env.LODB_NGINX_IMAGE;
// The stub's store as nginx-pages-store.test.mjs uses it: bucket lodb-pages, its pages on
// epoch 5, over plain HTTP on its alias.
const STORE = {
  LODB_EDGE_CIDR: '0.0.0.0/0',
  LODB_EDGE_SECRET: '',
  LODB_PAGES_STORE_ENABLED: '1',
  LODB_PAGES_STORE_SCHEME: 'http',
  LODB_PAGES_STORE_HOST: 'lodb-pages-store',
  LODB_PAGES_STORE_PORT: '9000',
  LODB_PAGES_STORE_BUCKET: 'lodb-pages',
  LODB_ARCHIVE_SERVE_EPOCH: '5',
};
// A page of the version whose object never comes: both addresses stay silent, one after the
// other. Then a page the store holds.
const SILENT = '/en/15.7.1/champions';
const STORED = '/en/15.2.1/champions';
const CLIENT = { forwardedFor: '203.0.113.1' };
// The defaults of nginx set an address aside for 10 s after one failure: both would be.
const PAGES_AFTER_FAILURE = 5;
// The soft limit each worker runs under, and the connections it may hold. The brackets keep
// pgrep from finding the shell that runs it.
const WORKER_LIMITS = 'for pid in $(pgrep -f "nginx: [w]orker"); do '
  + `awk '/^Max open files/ { print $4 }' "/proc/$pid/limits"; done`;
const WORKER_CONNECTIONS = /^\s*worker_connections\s+(\d+);/m;
// A request holds files beside its connections: a cached answer, a temporary one.
const FILES_PER_CONNECTION = 2;

describe('nginx image with a page store that fails now and then',
  { skip: IMAGE ? false : 'LODB_NGINX_IMAGE is not set' }, () => {
    let stack;
    before(async () => {
      stack = await startStack(IMAGE, STORE, { hasSecondStore: true });
    });
    after(() => stack?.stop());

    test('keeps asking the store after a page it did not answer in time', async () => {
      const unanswered = await send(stack.port, SILENT, CLIENT);
      assert.equal(unanswered.headers['x-lodb-source'], 'ssr');
      const sources = [];
      for (let page = 0; page < PAGES_AFTER_FAILURE; page += 1) {
        const answer = await send(stack.port, STORED, CLIENT);
        sources.push(answer.headers['x-lodb-source']);
      }
      assert.deepEqual(sources, Array(PAGES_AFTER_FAILURE).fill('store'));
    });

    test('lets each worker open the files its connections need', async () => {
      const conf = (await stack.exec('cat', '/etc/nginx/nginx.conf')).stdout;
      const needed = FILES_PER_CONNECTION * Number(WORKER_CONNECTIONS.exec(conf)[1]);
      const limits = (await stack.exec('sh', '-c', WORKER_LIMITS)).stdout.trim().split('\n');
      assert.ok(limits.every((limit) => Number(limit) >= needed), `${limits} for ${needed}`);
    });
  });
