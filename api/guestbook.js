/* The guestbook: anonymous notes, kept in Upstash Redis (connect it to the Vercel project under Storage).
   GET lists the latest notes; POST adds one; DELETE removes one, with the owner's password.
   Environment variables (Vercel → Settings → Environment Variables):
     KV_REST_API_URL + KV_REST_API_TOKEN (or any <PREFIX>_REST_API_URL / _TOKEN) — set by the Upstash integration
     GUESTBOOK_PASSWORD — the password the delete button asks for (never written in this file) */
const crypto = require('crypto');

const ORIGINS = ['https://human-scale.vercel.app', 'https://haleyhylee.github.io'];
const KINDS = ['love', 'bug', 'idea'];
const MAX_LIST = 200, POSTS_PER_10MIN = 5, WRONG_PW_PER_15MIN = 5;

const envEnd = (end) => { const k = Object.keys(process.env).find((n) => n.endsWith(end) && !n.endsWith('READ_ONLY_TOKEN')); return k ? process.env[k] : ''; }; // whatever prefix the integration was given
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envEnd('_REST_API_URL') || envEnd('_REDIS_REST_URL');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envEnd('_REST_API_TOKEN') || envEnd('_REDIS_REST_TOKEN');
const PW = process.env.GUESTBOOK_PASSWORD || '';

async function redis(cmds) { // one round trip: a pipeline of commands, each ['CMD', ...args]
  const r = await fetch(`${URL_}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  const out = await r.json();
  for (const x of out) if (x.error) throw new Error(x.error);
  return out.map((x) => x.result);
}

const ipOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
const ipKey = (ip) => crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24); // no raw addresses are stored
const clean = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, n);
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

async function hits(key, windowSec) { const [n] = await redis([['INCR', key], ['EXPIRE', key, windowSec, 'NX']]); return n; }

async function list() {
  const [ids] = await redis([['ZREVRANGE', 'gb:ids', 0, MAX_LIST - 1]]);
  if (!ids || !ids.length) return [];
  const [rows] = await redis([['HMGET', 'gb:msgs', ...ids]]);
  return rows.filter(Boolean).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}

module.exports = async (req, res) => {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'not-configured' });

  try {
    if (req.method === 'GET') return res.status(200).json({ items: await list() });

    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const ip = ipKey(ipOf(req));

    if (req.method === 'POST') {
      if (b.hp) return res.status(200).json({ ok: true }); // a bot filled the hidden field
      const msg = clean(b.msg, 2000); if (!msg) return res.status(400).json({ error: 'empty' });
      if ((await hits(`gb:rl:post:${ip}`, 600)) > POSTS_PER_10MIN) return res.status(429).json({ error: 'slow-down' });
      const item = { id: `${Date.now().toString(36)}${crypto.randomBytes(4).toString('hex')}`, t: Date.now(), kind: KINDS.includes(b.kind) ? b.kind : 'love', who: clean(b.who, 40), msg, ctx: clean(b.ctx, 200) };
      await redis([['HSET', 'gb:msgs', item.id, JSON.stringify(item)], ['ZADD', 'gb:ids', item.t, item.id]]);
      return res.status(201).json({ item });
    }

    if (req.method === 'DELETE') {
      if (!PW) return res.status(503).json({ error: 'no-password-set' });
      const key = `gb:rl:pw:${ip}`, [tries] = await redis([['GET', key]]);
      if (+tries >= WRONG_PW_PER_15MIN) return res.status(429).json({ error: 'locked' });
      if (!same(clean(b.pw, 100), PW)) { await hits(key, 900); return res.status(403).json({ error: 'wrong-password' }); }
      const id = clean(b.id, 40); if (!id) return res.status(400).json({ error: 'no-id' });
      await redis([['HDEL', 'gb:msgs', id], ['ZREM', 'gb:ids', id]]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'method' });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
