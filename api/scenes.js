/* Shared scenes: a scene code (the whole setup: product, size, colour, person, pose, view, camera) posted with a title, for others to open.
   Kept in the same Upstash Redis as the guestbook.
   GET ?sort=top|new lists them; GET ?c=ABC2345 gives the scene under a short code; POST { save: code } keeps one under a 7-character code;
   POST { title, who, prod, code, thumb } adds one to the gallery (thumb: a small square JPEG data URL, served at GET ?thumb=id); POST { like: id } recommends one (once per visitor);
   DELETE { id, pw } removes one, with the guestbook's owner password.
   Environment variables (Vercel → Settings → Environment Variables), never written in this file:
     KV_REST_API_URL + KV_REST_API_TOKEN (or any <PREFIX>_REST_API_URL / _TOKEN) — set by the Upstash integration
     GUESTBOOK_PASSWORD — the owner's password for deleting */
const crypto = require('crypto');

const ORIGINS = ['https://human-scale.vercel.app', 'https://haleyhylee.github.io'];
const SHORT_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', SHORT_RE = /^[A-HJKMNP-Z2-9]{7}$/, SAVES_PER_10MIN = 60, TEMP_SEC = 30 * 86400; // no 0/O, 1/I/L: read aloud or typed without mix-ups
const MAX_LIST = 120, POSTS_PER_10MIN = 5, LIKES_PER_10MIN = 60, WRONG_PW_PER_15MIN = 5, MAX_CODE = 8000, MAX_THUMB = 90000; // MAX_THUMB: base64 characters of a small square JPEG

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
  return rows.map((s, i) => { try { const it = JSON.parse(s); it.likes = Math.round(+likes[i] || 0); return it; } catch { return null; } }).filter(Boolean);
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
      await redis([['PERSIST', `sc:code:${id}`], ['PERSIST', `sc:hash:${h}`]]);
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
      const title = clean(b.title, 60); if (!title) return res.status(400).json({ error: 'no-title' });
      if ((await hits(`sc:rl:post:${ip}`, 600)) > POSTS_PER_10MIN) return res.status(429).json({ error: 'slow-down' });
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.thumb || '')), th = m && m[1].length <= MAX_THUMB ? m[1] : '';
      const item = { id: `${Date.now().toString(36)}${crypto.randomBytes(4).toString('hex')}`, t: Date.now(), title, who: clean(b.who, 30), prod: clean(b.prod, 60), code, th: th ? 1 : 0 };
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
