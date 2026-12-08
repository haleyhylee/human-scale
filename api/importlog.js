/* Model-import errors: when a file a visitor picks fails to open, the page sends a few facts about it (name, size, format,
   the error, its first bytes, the browser) so the owner can see which files break. The file itself is never sent or kept.
   POST { name, size, ext, err, head, ua } adds one; POST { list: true, pw } lists them, POST { clear: true, pw } empties the log.
   Same Upstash Redis and the same owner password (GUESTBOOK_PASSWORD) as the guestbook. */
const crypto = require('crypto');

const ORIGINS = ['https://human-scale.vercel.app', 'https://haleyhylee.github.io'];
const MAX_KEEP = 300, POSTS_PER_10MIN = 10, WRONG_PW_PER_15MIN = 5, TTL_DAYS = 90;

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

module.exports = async (req, res) => {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'not-configured' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const ip = ipKey(ipOf(req));
    if (b.list || b.clear) { // the owner only
      if (!PW) return res.status(503).json({ error: 'no-password-set' });
      const key = `il:rl:pw:${ip}`, [tries] = await redis([['GET', key]]);
      if (+tries >= WRONG_PW_PER_15MIN) return res.status(429).json({ error: 'locked' });
      if (!same(clean(b.pw, 100), PW)) { await hits(key, 900); return res.status(403).json({ error: 'wrong-password' }); }
      if (b.clear) { await redis([['DEL', 'il:logs']]); return res.status(200).json({ ok: true }); }
      const [rows] = await redis([['LRANGE', 'il:logs', 0, MAX_KEEP - 1]]);
      return res.status(200).json({ items: (rows || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean) });
    }
    if ((await hits(`il:rl:post:${ip}`, 600)) > POSTS_PER_10MIN) return res.status(429).json({ error: 'slow-down' });
    const item = { t: Date.now(), name: clean(b.name, 120), size: Math.max(0, Math.round(+b.size || 0)), ext: clean(b.ext, 10), err: clean(b.err, 300), head: clean(b.head, 64).replace(/[^0-9a-f ]/gi, ''), ua: clean(b.ua, 160), lang: clean(b.lang, 10) };
    await redis([['LPUSH', 'il:logs', JSON.stringify(item)], ['LTRIM', 'il:logs', 0, MAX_KEEP - 1], ['EXPIRE', 'il:logs', TTL_DAYS * 86400]]);
    return res.status(201).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
