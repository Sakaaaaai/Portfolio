// node --test worker.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './worker.mjs';

const ASSETS = { fetch: async () => new Response('0123456789', { headers: { ETag: '"a"', 'Content-Length': '10' } }) };
const get = async (range, more) => {
  const r = await worker.fetch(new Request('https://x/media/a.mp4', { headers: { ...(range && { Range: range }), ...more } }), { ASSETS });
  return [r.status, await r.text(), r.headers.get('Content-Range')];
};

test('answers byte ranges', async () => {
  assert.deepEqual(await get(), [200, '0123456789', null]);
  assert.deepEqual(await get('bytes=0-1'), [206, '01', 'bytes 0-1/10']);
  assert.deepEqual(await get('bytes=7-'), [206, '789', 'bytes 7-9/10']);
  assert.deepEqual(await get('bytes=8-99'), [206, '89', 'bytes 8-9/10']);
  assert.deepEqual(await get('bytes=-3'), [206, '789', 'bytes 7-9/10']);
  assert.deepEqual(await get('bytes=10-'), [416, '', 'bytes */10']);
  assert.deepEqual(await get('bytes=0-1,4-5'), [200, '0123456789', null]);
  assert.deepEqual(await get('bytes=0-1', { 'If-Range': '"old"' }), [200, '0123456789', null]);
});
