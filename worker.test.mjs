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

const post = async (fields, { headers, success = true, send = async () => {} } = {}) => {
  const sent = [];
  const body = new FormData();
  Object.entries(fields).forEach(([key, value]) => body.set(key, value));
  const request = new Request('https://x/api/contact', { method: 'POST', body, headers: { Origin: 'https://x', 'Content-Length': '500', ...headers } });
  const env = { LIMIT: { limit: async () => ({ success }) }, EMAIL: { send: async mail => { await send(); sent.push(mail); } } };
  return [(await worker.fetch(request, env)).status, sent];
};
const good = { name: '山田 花子', email: 'hanako@example.com', message: 'こんにちは\r\n面談の件です' };

test('sends the contact form to the one address, with the visitor in Reply-To', async () => {
  const [status, [mail]] = await post(good);
  assert.equal(status, 204);
  assert.equal(mail.to, 'sakaimasahiko23@gmail.com');
  assert.equal(mail.replyTo, 'hanako@example.com');
  assert.match(mail.text, /山田 花子[^]*こんにちは\n面談の件です/);
  assert.equal((await post({ ...good, name: 'a\r\nBcc: b@example.com' }))[1][0].subject, '【ポートフォリオ】a Bcc: b@example.com さんからの連絡');
  assert.equal((await post({ ...good, message: 'あ\n'.repeat(1999) + 'あ' }))[0], 204);
});

test('refuses a bad contact form without sending', async () => {
  const none = async (status, ...args) => assert.deepEqual(await post(...args), [status, []]);
  await none(400, {});
  await none(400, { ...good, name: ' ' });
  await none(400, { ...good, message: '' });
  await none(400, { ...good, message: 'a'.repeat(4001) });
  for (const email of ['hanako', 'a@b', 'a@example.com,b@example.com', 'a@example.com\nBcc: b@example.com']) await none(400, { ...good, email });
  await none(403, good, { headers: { Origin: 'https://evil.example' } });
  await none(413, good, { headers: { 'Content-Length': '50001' } });
  await none(429, good, { success: false });
  await none(502, good, { send: async () => { throw new Error('down'); } });
  assert.equal((await worker.fetch(new Request('https://x/api/contact'), {})).status, 405);
});
