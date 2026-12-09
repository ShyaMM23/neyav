// Private media proxy.
// The browser only ever sees /api/media/<key>. The real Google Drive file IDs live in
// the MEDIA_MAP environment variable on the server and are never bundled into the site.
import { Readable } from 'node:stream';

const DRIVE_VIDEO = (id) => `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
const DRIVE_IMAGE = (id, w) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`;

const KEY_RE = /^(reel|photo)-[a-z0-9-]{1,24}$/;
const PASS = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified'];

function getMap(env) {
  try { return JSON.parse(env.MEDIA_MAP || '{}'); } catch { return {}; }
}

export async function handleMedia(req, res, key, env = process.env) {
  const deny = (code) => { res.statusCode = code; res.setHeader('Cache-Control', 'no-store'); res.end(); };

  if (req.method !== 'GET' && req.method !== 'HEAD') return deny(405);
  if (!KEY_RE.test(key || '')) return deny(404);

  // Block hot-linking and "open in new tab" of the raw media URL (modern browsers send these headers).
  const site = req.headers['sec-fetch-site'];
  const dest = req.headers['sec-fetch-dest'];
  if (site && !['same-origin', 'same-site'].includes(site)) return deny(403);
  if (dest && !['video', 'image', 'audio', 'empty'].includes(dest)) return deny(403);

  const id = getMap(env)[key];
  if (!id) return deny(404);

  const isVideo = key.startsWith('reel-');
  const url = isVideo ? DRIVE_VIDEO(id) : DRIVE_IMAGE(id, 1600);
  const headers = { 'User-Agent': 'Mozilla/5.0' };
  if (req.headers.range) headers.Range = req.headers.range;

  let upstream;
  try { upstream = await fetch(url, { headers, redirect: 'follow' }); }
  catch { return deny(502); }

  const type = upstream.headers.get('content-type') || '';
  // Drive returns an HTML page when the file is not shared / quota exceeded — never leak that.
  if (!upstream.ok && upstream.status !== 206) return deny(upstream.status === 404 ? 404 : 502);
  if (type.includes('text/html')) return deny(502);

  res.statusCode = upstream.status;
  for (const h of PASS) { const v = upstream.headers.get(h); if (v) res.setHeader(h, v); }
  if (!upstream.headers.get('accept-ranges') && isVideo) res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('Cache-Control', isVideo ? 'private, max-age=3600' : 'public, max-age=86400');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'HEAD' || !upstream.body) return res.end();
  const stream = Readable.fromWeb(upstream.body);
  req.on('close', () => stream.destroy());
  stream.on('error', () => res.end());
  stream.pipe(res);
}
