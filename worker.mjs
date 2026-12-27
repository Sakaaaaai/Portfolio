// Workers static assets ignore Range, and Safari may not play a video without it.
async function media(request, env) {
  const asset = await env.ASSETS.fetch(request);
  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '') ?? [];
  const since = request.headers.get('If-Range');
  const whole = !(from || to) || (since && since !== asset.headers.get('ETag'));
  if (request.method !== 'GET' || asset.status !== 200 || whole) return new Response(asset.body, { status: asset.status, headers });

  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  headers.delete('Content-Length');
  headers.set('Content-Range', start > end ? `bytes */${size}` : `bytes ${start}-${end}/${size}`);
  return start > end ? new Response(null, { status: 416, headers }) : new Response(body.slice(start, end + 1), { status: 206, headers });
}

// The contact form (src/components/ContactDialog.js). Keep the limits the same as there.
async function contact(request, env) {
  const answer = status => new Response(null, { status });
  if (request.method !== 'POST') return answer(405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return answer(403);
  if (Number(request.headers.get('Content-Length') ?? Infinity) > 50000) return answer(413);
  if (!(await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? '' })).success) return answer(429);

  const form = await request.formData().catch(() => new FormData());
  const field = name => String(form.get(name) ?? '').replace(/\r\n?/g, '\n').trim();
  const name = field('name').replace(/\s+/g, ' ');
  const email = field('email');
  const message = field('message');
  if (!name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 4000) return answer(400);

  try {
    await env.EMAIL.send({
      from: { email: 'contact@sakaaaaai.dev', name: 'ポートフォリオの連絡フォーム' },
      to: 'sakaimasahiko23@gmail.com',
      replyTo: email,
      subject: `【ポートフォリオ】${name} さんからの連絡`,
      text: `お名前：${name}\nメール：${email}\n\n${message}\n`,
    });
    return answer(204);
  } catch (error) {
    console.error('contact form:', error.code, error.message);
    return answer(502);
  }
}

const site = {
  fetch: (request, env) => (new URL(request.url).pathname === '/api/contact' ? contact : media)(request, env),
};

export default site;
