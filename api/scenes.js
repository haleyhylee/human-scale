/* Shared scenes: a scene code (the whole setup: product, size, colour, person, pose, view, camera) posted with a title, for others to open.
   Kept in the same Upstash Redis as the guestbook.
   GET ?sort=top|new lists them; GET ?c=ABC2345 gives the scene under a short code; POST { save: code } keeps one under a 7-character code;
   POST { title, who, prod, code, thumb } adds one to the gallery (thumb: a small square JPEG data URL, served at GET ?thumb=id); POST { like: id } recommends one (once per visitor);
   POST { keep: ID, og, prod } with a wide JPEG keeps a link's preview picture; GET ?share=ID (/s/ID) is the link page, GET ?og=ID its picture;
   DELETE { id, pw } removes one, with the guestbook's owner password.
   Environment variables (Vercel → Settings → Environment Variables), never written in this file:
     KV_REST_API_URL + KV_REST_API_TOKEN (or any <PREFIX>_REST_API_URL / _TOKEN) — set by the Upstash integration
     GUESTBOOK_PASSWORD — the owner's password for deleting */
const crypto = require('crypto');

const ORIGINS = ['https://human-scale.vercel.app', 'https://haleyhylee.github.io'];
const SHORT_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', SHORT_RE = /^[A-HJKMNP-Z2-9]{7}$/, SAVES_PER_10MIN = 60, TEMP_SEC = 30 * 86400; // no 0/O, 1/I/L: read aloud or typed without mix-ups
const MAX_LIST = 120, POSTS_PER_10MIN = 5, LIKES_PER_10MIN = 60, WRONG_PW_PER_15MIN = 5, MAX_CODE = 8000, MAX_THUMB = 90000, MAX_OG = 200000; // MAX_THUMB: base64 characters of a small square JPEG

const envEnd = (end) => { const k = Object.keys(process.env).find((n) => n.endsWith(end) && !n.endsWith('READ_ONLY_TOKEN')); return k ? process.env[k] : ''; };
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envEnd('_REST_API_URL') || envEnd('_REDIS_REST_URL');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envEnd('_REST_API_TOKEN') || envEnd('_REDIS_REST_TOKEN');
const PW = process.env.GUESTBOOK_PASSWORD || '';

async function redis(cmds) {
  const r = await fetch(`${URL_}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  const out = await r.json();
  for (const x of out) if (x.error) throw new Error(x.error);
  return out.map((x) => x.result);
}

const ipOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
const ipKey = (ip) => crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24); // no raw addresses are stored
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
async function hits(key, windowSec) { const [n] = await redis([['INCR', key], ['EXPIRE', key, windowSec, 'NX']]); return n; }

async function list(sort) {
  const [ids] = await redis([['ZREVRANGE', sort === 'new' ? 'sc:new' : 'sc:top', 0, MAX_LIST - 1]]);
  if (!ids || !ids.length) return [];
  const [rows, likes] = await redis([['HMGET', 'sc:items', ...ids], ['ZMSCORE', 'sc:top', ...ids]]);
  const items = rows.map((s, i) => { try { const it = JSON.parse(s); it.likes = Math.round(+likes[i] || 0); return it; } catch { return null; } }).filter(Boolean);
  for (const it of items) if (!it.sc && it.code) { // an older card with no short code: given one once, kept for good, so every card shows its code
    try { const id = await shortFor(it.code); if (id) { it.sc = id; const { likes: _l, ...keep } = it; await redis([['HSET', 'sc:items', it.id, JSON.stringify(keep)]]); } } catch {} }
  return items;
}
async function shortFor(code) { // the scene's 7-character code: the one it already has, or a new one kept for good
  const h = crypto.createHash('sha256').update(code).digest('hex').slice(0, 32), [had] = await redis([['GET', `sc:hash:${h}`]]);
  if (had) { await redis([['PERSIST', `sc:code:${had}`], ['PERSIST', `sc:hash:${h}`]]); return had; }
  for (let i = 0; i < 6; i++) { const id = Array.from(crypto.randomBytes(7), (x) => SHORT_ABC[x % SHORT_ABC.length]).join(''); const [ok] = await redis([['SET', `sc:code:${id}`, code, 'NX']]); if (ok) { await redis([['SET', `sc:hash:${h}`, id]]); return id; } }
  return null;
}

module.exports = async (req, res) => {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'not-configured' });

  try {
    if (req.method === 'GET' && req.query?.c) { // a short code: the scene saved under it
      const id = String(req.query.c).toUpperCase(); if (!SHORT_RE.test(id)) return res.status(400).json({ error: 'bad-id' });
      const [code] = await redis([['GET', `sc:code:${id}`]]); return code ? res.status(200).json({ code }) : res.status(404).json({ error: 'gone' });
    }
    if (req.method === 'GET' && req.query?.thumb) { // a shared scene's square picture: never changes, so cached for good
      const id = clean(req.query.thumb, 40), [b64] = await redis([['GET', `sc:thumb:${id}`]]);
      if (!b64) return res.status(404).end();
      res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable'); // kept at Vercel's edge too: asked once
      return res.status(200).send(Buffer.from(b64, 'base64'));
    }
    if (req.method === 'GET' && req.query?.og) { // a linked scene's wide picture, for chat-app link previews
      const id = String(req.query.og).toUpperCase(); if (!SHORT_RE.test(id)) return res.status(400).end();
      const [b64] = await redis([['GET', `sc:og:${id}`]]);
      if (!b64) { res.setHeader('Cache-Control', 'public, s-maxage=60'); res.setHeader('Location', '/og-image.png?v=3'); return res.status(302).end(); } // none kept: the site's own
      res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
      return res.status(200).send(Buffer.from(b64, 'base64'));
    }
    if (req.method === 'GET' && req.query?.share) { // /s/ID: a page with the scene's own link preview that opens the scene
      const id = String(req.query.share).toUpperCase(); if (!SHORT_RE.test(id)) { res.setHeader('Location', '/'); return res.status(302).end(); }
      const [code, prod] = await redis([['EXISTS', `sc:code:${id}`], ['GET', `sc:ogt:${id}`]]);
      const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
      const site = 'https://human-scale.vercel.app', to = code ? `/?scene=${id}` : '/';
      const title = esc(prod ? `${prod} · Human — Scale` : 'Human — Scale'), desc = esc(code ? '사람을 기준으로 본 이 장면을 그대로 열어요 · Open this scene as it was set up' : '사람을 기준으로 제품 크기를 확인하기');
      const img = code ? `${site}/api/scenes?og=${id}` : `${site}/og-image.png?v=3`;
      res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'public, s-maxage=300');
      return res.status(200).send(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${desc}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Human — Scale"><meta property="og:url" content="${site}/s/${id}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${img}">
<meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${site}${to}"></head>
<body><script>location.replace(${JSON.stringify(to)})</script><a href="${to}">Human — Scale</a></body></html>`);
    }
    if (req.method === 'GET') { res.setHeader('Cache-Control', 'public, s-maxage=20, stale-while-revalidate=60'); return res.status(200).json({ items: await list(String(req.query?.sort || '')) }); } // the list served from the edge for 20 s: fewer calls

    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const ip = ipKey(ipOf(req));

    if (req.method === 'POST' && b.save) { // a scene kept under a 7-character code (the same scene always gets the same one)
      const code = String(b.save).trim();
      if (!/^HS1-[A-Za-z0-9_-]+$/.test(code) || code.length > MAX_CODE) return res.status(400).json({ error: 'bad-code' });
      const h = crypto.createHash('sha256').update(code).digest('hex').slice(0, 32), [had] = await redis([['GET', `sc:hash:${h}`]]);
      if (had) return res.status(200).json({ id: had });
      if ((await hits(`sc:rl:save:${ip}`, 600)) > SAVES_PER_10MIN) return res.status(429).json({ error: 'slow-down' });
      for (let i = 0; i < 6; i++) {
        const id = Array.from(crypto.randomBytes(7), (x) => SHORT_ABC[x % SHORT_ABC.length]).join('');
        const [ok] = await redis([['SET', `sc:code:${id}`, code, 'NX', 'EX', TEMP_SEC]]);
        if (ok) { await redis([['SET', `sc:hash:${h}`, id, 'EX', TEMP_SEC]]); return res.status(201).json({ id }); }
      }
      return res.status(500).json({ error: 'no-id' });
    }

    if (req.method === 'POST' && b.keep) { // a code copied, linked, saved or shared: kept for good (one only shown goes after 30 days)
      const id = String(b.keep).toUpperCase(); if (!SHORT_RE.test(id)) return res.status(400).json({ error: 'bad-id' });
      const [code] = await redis([['GET', `sc:code:${id}`]]); if (!code) return res.status(404).json({ error: 'gone' });
      const h = crypto.createHash('sha256').update(code).digest('hex').slice(0, 32);
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.og || '')), og = m && m[1].length <= MAX_OG ? m[1] : ''; // a link: its picture, the first one sent
      await redis([['PERSIST', `sc:code:${id}`], ['PERSIST', `sc:hash:${h}`], ...(og ? [['SET', `sc:og:${id}`, og, 'NX'], ['SET', `sc:ogt:${id}`, clean(b.prod, 80), 'NX']] : [])]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'POST' && b.like) { // a recommendation: one per visitor per scene
      const id = clean(b.like, 40);
      const [ok] = await redis([['HEXISTS', 'sc:items', id]]); if (!ok) return res.status(404).json({ error: 'gone' });
      if ((await hits(`sc:rl:like:${ip}`, 600)) > LIKES_PER_10MIN) return res.status(429).json({ error: 'slow-down' });
      const [added] = await redis([['SADD', `sc:liked:${id}`, ip]]);
      if (added) await redis([['ZINCRBY', 'sc:top', 1, id]]);
      const [n] = await redis([['ZSCORE', 'sc:top', id]]);
      return res.status(200).json({ likes: Math.round(+n || 0), already: !added });
    }

    if (req.method === 'POST') {
      if (b.hp) return res.status(200).json({ ok: true }); // a bot filled the hidden field
      const code = String(b.code || '').trim();
      if (!/^HS1-[A-Za-z0-9_-]+$/.test(code) || code.length > MAX_CODE) return res.status(400).json({ error: 'bad-code' });
      const title = clean(b.title, 60), sc = SHORT_RE.test(String(b.sc || '').toUpperCase()) ? String(b.sc).toUpperCase() : ''; // a name is optional: without one the card shows its code
      if ((await hits(`sc:rl:post:${ip}`, 600)) > POSTS_PER_10MIN) return res.status(429).json({ error: 'slow-down' });
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.thumb || '')), th = m && m[1].length <= MAX_THUMB ? m[1] : '';
      const item = { id: `${Date.now().toString(36)}${crypto.randomBytes(4).toString('hex')}`, t: Date.now(), title, sc, who: clean(b.who, 30), prod: clean(b.prod, 60), code, th: th ? 1 : 0 };
      await redis([['HSET', 'sc:items', item.id, JSON.stringify(item)], ['ZADD', 'sc:new', item.t, item.id], ['ZADD', 'sc:top', 0, item.id], ...(th ? [['SET', `sc:thumb:${item.id}`, th]] : [])]);
      return res.status(201).json({ item: { ...item, likes: 0 } });
    }

    if (req.method === 'DELETE') {
      if (!PW) return res.status(503).json({ error: 'no-password-set' });
      const key = `sc:rl:pw:${ip}`, [tries] = await redis([['GET', key]]);
      if (+tries >= WRONG_PW_PER_15MIN) return res.status(429).json({ error: 'locked' });
      if (!same(clean(b.pw, 100), PW)) { await hits(key, 900); return res.status(403).json({ error: 'wrong-password' }); }
      const id = clean(b.id, 40); if (!id) return res.status(400).json({ error: 'no-id' });
      await redis([['HDEL', 'sc:items', id], ['ZREM', 'sc:new', id], ['ZREM', 'sc:top', id], ['DEL', `sc:liked:${id}`], ['DEL', `sc:thumb:${id}`]]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
