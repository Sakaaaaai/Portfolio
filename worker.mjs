// Workers static assets ignore Range, and Safari may not play a video without it. Runs for /media/* only.
const media = {
  async fetch(request, env) {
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
  },
};

export default media;
