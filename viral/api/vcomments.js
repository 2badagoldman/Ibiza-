// Ibiza Viral Hits: likes + comments, YouTube style (Dec 3 2026, Dan: "add comment to the viral page so its like the social media page
// for the app users can see who liked or commented like youtube does").
//   GET  /api/vcomments?op=get&s=<slug>          public: like count, who liked (signed-in names), comments (hidden ones left out)
//   GET  /api/vcomments?op=counts                 public: {slug:[likes, comments]} for every hit (feed badges)
//   POST /api/vcomments?op=like   {s, on, did}    guests count anonymously by device; signed-in likers are shown by name
//   POST /api/vcomments?op=post   {s, t, re}      signed in only (Firebase ID token). Profanity filter, no links/phones/emails, rate limited
//   POST /api/vcomments?op=clike  {s, c, on}      like a comment (signed in)
//   POST /api/vcomments?op=report {s, c, why}     anyone; 3 different reporters hide it until the owner reviews it in /admin
//   POST /api/vcomments?op=del    {s, c}          the comment's author, or the owner
//   GET  /api/vcomments?op=mod                    owner only: every comment, reported first
//   POST /api/vcomments?op=modset {s, c, act}     owner only: act = hide | show | delete | ban | unban
//   POST /api/vcomments?op=ev     {e:[[s,f,k,rp,sh,c],...]}  anonymous watch signals for the For-you brain (no ids, no IPs kept; never Kids/u13)
//   GET  /api/vcomments?op=stats                  public: {slug:[plays, watch%sum, skips, replays, shares, comment opens, finishes]}
// Person ids follow the shared Viral contract: pid = HMAC(KEY,'pid|'+uid).hex[0..16], KEY = sha256('ibiza-admin-v1|'+BLOB token).
// Raw uids, emails and IPs are never stored. Data: Vercel Blob vc/s/<slug>.json (one doc per hit) + vc/ban.json. No paid service.
const crypto = require('crypto');
const { put, list } = require('@vercel/blob');

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'gen-lang-client-0743348256';
const KEY = () => crypto.createHash('sha256').update('ibiza-admin-v1|' + (process.env.BLOB_READ_WRITE_TOKEN || 'x')).digest();
const hm = (s, n = 10) => crypto.createHmac('sha256', KEY()).update(String(s)).digest('hex').slice(0, n);
const pidOf = (uid) => hm('pid|' + uid, 16);
const clamp = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f‪-‮⁦-⁩]+/g, ' ').replace(/[ \t]{3,}/g, '  ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
const SLUG = /^[a-z0-9][a-z0-9-]{1,80}$/, CID = /^[a-z0-9]{6,16}$/;

// ---------- profanity / safety ----------
const fold = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't').replace(/\+/g, 't');
// hate slurs and sexual-violence terms: the comment is refused outright
const HARD = ['nigger', 'nigga', 'niggas', 'faggot', 'fag', 'retard', 'tranny', 'chink', 'spic', 'kike', 'wetback', 'coon', 'gook', 'raghead', 'paki', 'dyke', 'rape', 'rapist', 'pedo', 'paedo', 'kys', 'killyourself', 'killurself', 'neck yourself'];
// everyday swearing: letters masked (songs on /viral are explicit, the comments stay clean)
const SOFT = ['fuck', 'fucking', 'fucker', 'motherfucker', 'shit', 'bullshit', 'bitch', 'bitches', 'cunt', 'dick', 'cock', 'pussy', 'asshole', 'bastard', 'slut', 'whore', 'hoe', 'twat', 'wanker', 'prick', 'porn', 'nude', 'nudes', 'sex', 'horny', 'cum', 'tits', 'boobs', 'damn', 'piss', 'crap'];
const squash = (s) => fold(s).replace(/[^a-z]/g, '').replace(/(.)\1{2,}/g, '$1$1');
function hardHit(t) {
  const words = fold(t).split(/[^a-z]+/).filter(Boolean), sq = squash(t);
  return HARD.some((w) => w.includes(' ') ? sq.includes(w.replace(/ /g, '')) : words.includes(w) || words.includes(w + 's') || (w.length >= 5 && sq.includes(w)));
}
function soften(t) {
  return t.replace(/[\p{L}\p{N}@$!|+]+/gu, (w) => {
    const f = fold(w).replace(/[^a-z]/g, '').replace(/(.)\1{2,}/g, '$1');
    return SOFT.some((s) => f === s || f === s + 's' || f === s + 'ing' || f === s + 'ed' || (s.length >= 4 && (f.startsWith(s) || f.endsWith(s)) && !/^(scrap|cocktail|cockpit|peacock|dickens|grape|class|bass|assess|assist|pass|mass|sussex|essex|hancock|shitake|document)/.test(f))) ? w[0] + '*'.repeat(Math.max(2, w.length - 1)) : w;
  });
}
const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|app|co|ly|gg|me|tv|xyz|link|site|info|biz|ru|cn)\b|t\.me\/|wa\.me\/|bit\.ly)/i;
const PHONE = /(\+?\d[\d\s().-]{8,}\d)/, EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, HANDLE = /(snap(chat)?|insta(gram)?|whats ?app|telegram|kik|onlyfans|cash ?app|venmo)\s*[:@]/i;
function check(t) {
  if (t.length < 1) return 'empty';
  if (hardHit(t)) return 'hate';
  if (LINK.test(t) || EMAIL.test(t) || PHONE.test(t) || HANDLE.test(t)) return 'contact';
  if (/(.)\1{14,}/u.test(t)) return 'spam';
  return '';
}

// ---------- Firebase ID token (RS256 against Google's published certs, same as /api/contact) ----------
let certs = null, certsExp = 0;
async function googleCerts() {
  if (certs && Date.now() < certsExp) return certs;
  const r = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  const m = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
  certs = await r.json(); certsExp = Date.now() + (m ? +m[1] * 1000 : 3600e3); return certs;
}
async function verifyIdToken(tok) {
  const p = String(tok || '').split('.'); if (p.length !== 3) return null;
  let h, c; try { h = JSON.parse(Buffer.from(p[0], 'base64url')); c = JSON.parse(Buffer.from(p[1], 'base64url')); } catch { return null; }
  if (h.alg !== 'RS256' || !h.kid) return null;
  const cs = await googleCerts(); const cert = cs[h.kid]; if (!cert) return null;
  const ok = crypto.createVerify('RSA-SHA256').update(p[0] + '.' + p[1]).verify(cert, Buffer.from(p[2], 'base64url'));
  const now = Date.now() / 1000;
  if (!ok || c.aud !== PROJECT || c.iss !== 'https://securetoken.google.com/' + PROJECT || !c.sub || c.exp < now || c.iat > now + 300) return null;
  return { uid: c.sub, name: c.name || '', email: c.email || '', picture: c.picture || '', anon: (c.firebase && c.firebase.sign_in_provider) === 'anonymous' };
}
async function who(req) { const a = String(req.headers.authorization || ''); return a.startsWith('Bearer ') ? verifyIdToken(a.slice(7)) : null; }
function display(u) { // first name + last initial (shared contract), from the verified token only
  let n = clamp(u.name, 60);
  if (!n && u.email) n = u.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\d+$/, '');
  const parts = n.split(/\s+/).filter(Boolean);
  n = parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1][0].toUpperCase() + '.' : (parts[0] || 'Ibiza fan');
  n = n.charAt(0).toUpperCase() + n.slice(1);
  if (hardHit(n)) n = 'Ibiza fan';
  const pic = /^https:\/\/[a-z0-9.-]+\.(googleusercontent\.com|twimg\.com|fbcdn\.net|gstatic\.com)\//i.test(u.picture) ? u.picture.slice(0, 300) : '';
  return { n: clamp(n, 40), p: pic };
}
let ownerCache = null, ownerAt = 0;
async function ownerHash() {
  if (ownerCache !== null && Date.now() - ownerAt < 60e3) return ownerCache;
  const r = await list({ prefix: 'adm/lock/owner', limit: 5 }); const b = (r.blobs || []).find((x) => x.pathname === 'adm/lock/owner');
  ownerCache = b ? String(await (await fetch(b.url + '?n=' + Date.now(), { cache: 'no-store' })).text()).trim() : '';
  ownerAt = Date.now(); return ownerCache;
}
async function isOwner(u) { if (!u) return false; const oh = await ownerHash(); return !!oh && oh === hm('owner|' + u.uid, 64); }

// ---------- storage: one JSON doc per hit, overwritten in place ----------
let BASE = '';
(() => { const m = /^vercel_blob_rw_([A-Za-z0-9]+)_/.exec(process.env.BLOB_READ_WRITE_TOKEN || ''); if (m) BASE = 'https://' + m[1].toLowerCase() + '.public.blob.vercel-storage.com/'; })();
const memo = new Map(); // slug -> {at, doc}
async function readJson(pathname, fallback) {
  if (!BASE) { const r = await list({ prefix: pathname, limit: 2 }); const b = (r.blobs || []).find((x) => x.pathname === pathname); if (!b) return fallback(); BASE = b.url.slice(0, b.url.length - pathname.length); }
  const r = await fetch(BASE + pathname + '?n=' + Date.now(), { cache: 'no-store' });
  if (r.status === 404 || r.status === 403) return fallback();
  if (!r.ok) throw new Error('blob ' + r.status);
  try { return await r.json(); } catch { return fallback(); }
}
async function writeJson(pathname, obj) {
  const r = await put(pathname, JSON.stringify(obj), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
  if (!BASE && r && r.url) BASE = r.url.slice(0, r.url.length - pathname.length);
}
const blank = () => ({ v: 1, lu: {}, la: [], c: [] });
async function getDoc(slug, fresh) {
  const m = memo.get(slug); if (!fresh && m && Date.now() - m.at < 8000) return m.doc;
  const d = await readJson('vc/s/' + slug + '.json', blank); d.lu = d.lu || {}; d.la = d.la || []; d.c = d.c || [];
  memo.set(slug, { at: Date.now(), doc: d }); if (memo.size > 400) memo.clear(); return d;
}
const locks = new Map(); // serialize writes to the same hit inside this instance
function edit(slug, fn) {
  const prev = locks.get(slug) || Promise.resolve();
  const run = prev.catch(() => {}).then(async () => { const d = await getDoc(slug, true); const out = await fn(d); if (out !== false) { await writeJson('vc/s/' + slug + '.json', d); memo.set(slug, { at: Date.now(), doc: d }); } return d; });
  locks.set(slug, run); run.finally(() => { if (locks.get(slug) === run) locks.delete(slug); }); return run;
}
let bans = null, bansAt = 0;
async function getBans(fresh) { if (!fresh && bans && Date.now() - bansAt < 30e3) return bans; bans = await readJson('vc/ban.json', () => ({ p: {} })); bans.p = bans.p || {}; bansAt = Date.now(); return bans; }

// ---------- public view ----------
function pub(slug, d, me) {
  const likers = Object.entries(d.lu).sort((a, b) => b[1][2] - a[1][2]);
  const c = d.c.filter((x) => !x.h).map((x) => ({ id: x.id, pid: x.pid, n: x.n, p: x.p, t: x.t, at: x.at, re: x.re || undefined, lk: (x.lk || []).length, mine: me && x.pid === me ? 1 : undefined, ilk: me && (x.lk || []).includes(me) ? 1 : undefined }));
  return { s: slug, likes: likers.length + d.la.length, likers: likers.slice(0, 30).map(([pid, v]) => ({ pid, n: v[0], p: v[1] })), named: likers.length, comments: c.length, c, liked: me ? (d.lu[me] ? 1 : 0) : undefined };
}
let feedSlugs = null, feedAt = 0;
async function slugs(req) {
  if (feedSlugs && Date.now() - feedAt < 300e3) return feedSlugs;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'ibizadj.app');
  const r = await fetch('https://' + host + '/viral/a/feed.json', { cache: 'no-store' }); const j = await r.json();
  feedSlugs = (j.items || []).map((x) => x.slug).filter((s) => SLUG.test(s)); feedAt = Date.now(); return feedSlugs;
}
async function body(req) { let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } } if (Buffer.isBuffer(b)) { try { b = JSON.parse(b.toString('utf8')); } catch { b = null; } } return b || {}; }
const rate = new Map(); // key -> [windowStart, n]
function limited(key, max, ms) { const now = Date.now(), w = rate.get(key) || [now, 0]; if (now - w[0] > ms) { w[0] = now; w[1] = 0; } w[1]++; rate.set(key, w); if (rate.size > 20000) rate.clear(); return w[1] > max; }
const newId = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');


// ---------- For-you brain: global watch stats (Dec 3). Counts only, batched in memory, written at most every 30 min per instance ----------
const G_PATH = 'vc/g.json', G_EVERY = 30 * 60e3;
let gDoc = null, gAt = 0, gFlushAt = Date.now(), gPend = {}, gPendN = 0, gBusy = null;
async function gRead(fresh) { if (!fresh && gDoc && Date.now() - gAt < 60e3) return gDoc; gDoc = await readJson(G_PATH, () => ({ v: 1, s: {} })); gDoc.s = gDoc.s || {}; gAt = Date.now(); return gDoc; }
function gAdd(dst, s, a) { const r = dst[s] || (dst[s] = [0, 0, 0, 0, 0, 0, 0]); for (let i = 0; i < 7; i++) r[i] += a[i] || 0; }
function gFlush() {
  if (gBusy) return gBusy;
  gBusy = (async () => { const pend = gPend; gPend = {}; gPendN = 0; gFlushAt = Date.now();
    try { const d = await gRead(true); Object.keys(pend).forEach((s) => gAdd(d.s, s, pend[s])); d.at = Date.now(); await writeJson(G_PATH, d); gDoc = d; gAt = Date.now(); }
    catch (e) { Object.keys(pend).forEach((s) => gAdd(gPend, s, pend[s])); gPendN++; throw e; } })().finally(() => { gBusy = null; });
  return gBusy;
}

module.exports = async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams, op = q.get('op') || 'get';
  res.setHeader('x-robots-tag', 'noindex');
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: 'not_configured' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  try {
    if (req.method === 'GET' && op === 'stats') {
      const d = await gRead(), out = {};
      Object.keys(d.s).forEach((k) => { out[k] = d.s[k].slice(); });
      Object.keys(gPend).forEach((k) => gAdd(out, k, gPend[k]));
      res.setHeader('cache-control', 'public, max-age=120, s-maxage=300, stale-while-revalidate=900');
      return res.status(200).json({ stats: out });
    }
    if (req.method === 'POST' && op === 'ev') {
      res.setHeader('cache-control', 'no-store');
      if (limited('e|' + ip, 90, 3600e3)) return res.status(429).json({ error: 'slow_down' });
      const b = await body(req); const ev = Array.isArray(b.e) ? b.e.slice(0, 24) : [];
      let ok = null; try { ok = await slugs(req); } catch { ok = null; }
      let n = 0;
      ev.forEach((x) => {
        if (!Array.isArray(x)) return; const s = String(x[0] || ''); if (!SLUG.test(s) || (ok && !ok.includes(s))) return;
        if (!gPend[s] && Object.keys(gPend).length > 300) return;
        const f = Math.max(0, Math.min(1, +x[1] || 0)), b1 = (v) => (v ? 1 : 0);
        gAdd(gPend, s, [1, Math.round(f * 100), b1(x[2]), Math.min(3, Math.max(0, +x[3] || 0) | 0), b1(x[4]), b1(x[5]), f >= 0.9 ? 1 : 0]); n++;
      });
      gPendN += n;
      if (gPendN >= 3 && Date.now() - gFlushAt > G_EVERY) await gFlush().catch((e) => console.error('[vcomments] g flush', e));
      return res.status(200).json({ ok: n });
    }
    if (req.method === 'GET' && op === 'counts') {
      const all = await slugs(req), out = {};
      const docs = await Promise.all(all.map((s) => getDoc(s).catch(() => blank())));
      all.forEach((s, i) => { const d = docs[i]; out[s] = [Object.keys(d.lu).length + d.la.length, d.c.filter((x) => !x.h).length]; });
      res.setHeader('cache-control', 'public, max-age=10, s-maxage=20, stale-while-revalidate=60');
      return res.status(200).json({ counts: out });
    }
    if (req.method === 'GET' && op === 'get') {
      const s = String(q.get('s') || ''); if (!SLUG.test(s)) return res.status(400).json({ error: 'slug' });
      const u = await who(req); const me = u ? pidOf(u.uid) : '';
      const d = await getDoc(s, !!u);
      res.setHeader('cache-control', u ? 'private, no-store' : 'public, max-age=5, s-maxage=8, stale-while-revalidate=30');
      return res.status(200).json(pub(s, d, me));
    }
    if (req.method === 'GET' && op === 'mod') {
      const u = await who(req); if (!(await isOwner(u))) return res.status(u ? 403 : 401).json({ error: u ? 'not_admin' : 'sign_in' });
      res.setHeader('cache-control', 'no-store');
      const all = await slugs(req), out = [];
      const docs = await Promise.all(all.map((s) => getDoc(s, true).catch(() => blank())));
      all.forEach((s, i) => docs[i].c.forEach((x) => out.push({ s, id: x.id, pid: x.pid, n: x.n, p: x.p, t: x.t, at: x.at, h: x.h || 0, rp: (x.rp || []).length, why: x.why || [], lk: (x.lk || []).length })));
      out.sort((a, b) => (b.rp > 0) - (a.rp > 0) || b.at - a.at);
      const B = await getBans(true);
      return res.status(200).json({ list: out.slice(0, 1000), reported: out.filter((x) => x.rp > 0 && x.h !== 2).length, bans: Object.entries(B.p).map(([pid, v]) => ({ pid, n: v[0], at: v[1] })) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
    res.setHeader('cache-control', 'no-store');
    const b = await body(req), s = String(b.s || '');
    if (op !== 'modset' && !SLUG.test(s)) return res.status(400).json({ error: 'slug' });
    if (op !== 'modset' && !(await slugs(req)).includes(s)) return res.status(404).json({ error: 'slug' });
    const u = await who(req), me = u ? pidOf(u.uid) : '';

    if (op === 'like') {
      if (limited('l|' + ip, 120, 3600e3)) return res.status(429).json({ error: 'slow_down' });
      const on = !!b.on, did = /^[a-z0-9]{8,40}$/i.test(String(b.did || '')) ? hm('did|' + b.did, 12) : '';
      if (!me && !did) return res.status(400).json({ error: 'did' });
      const prof = u ? display(u) : null;
      const d = await edit(s, (d) => {
        if (me) { if (on) d.lu[me] = [prof.n, prof.p, Date.now()]; else delete d.lu[me]; if (did) d.la = d.la.filter((x) => x !== did); }
        else { const i = d.la.indexOf(did); if (on && i < 0) { d.la.push(did); if (d.la.length > 20000) d.la.splice(0, d.la.length - 20000); } else if (!on && i > -1) d.la.splice(i, 1); else return false; }
      });
      return res.status(200).json(pub(s, d, me));
    }
    if (op === 'report') {
      const c = String(b.c || ''); if (!CID.test(c)) return res.status(400).json({ error: 'id' });
      if (limited('r|' + ip, 20, 3600e3)) return res.status(429).json({ error: 'slow_down' });
      const why = ['spam', 'hate', 'bully', 'sexual', 'other'].includes(b.why) ? b.why : 'other';
      const rid = me || hm('rip|' + ip, 12);
      await edit(s, (d) => { const x = d.c.find((y) => y.id === c); if (!x) return false; x.rp = x.rp || []; if (x.rp.includes(rid)) return false; x.rp.push(rid); x.why = Array.from(new Set((x.why || []).concat(why))); if (x.rp.length >= 3 && !x.h) x.h = 1; });
      return res.status(200).json({ ok: true });
    }
    if (op === 'modset') {
      if (!(await isOwner(u))) return res.status(u ? 403 : 401).json({ error: u ? 'not_admin' : 'sign_in' });
      const act = String(b.act || ''), c = String(b.c || '');
      if (act === 'ban' || act === 'unban') {
        const pid = String(b.pid || ''); if (!/^[a-f0-9]{16}$/.test(pid)) return res.status(400).json({ error: 'pid' });
        const B = await getBans(true); if (act === 'ban') B.p[pid] = [clamp(b.n, 40), Date.now()]; else delete B.p[pid];
        await writeJson('vc/ban.json', B); bans = B; bansAt = Date.now();
        if (act === 'ban' && SLUG.test(s)) await edit(s, (d) => { d.c.forEach((x) => { if (x.pid === pid) x.h = 2; }); });
        return res.status(200).json({ ok: true });
      }
      if (!SLUG.test(s) || !CID.test(c)) return res.status(400).json({ error: 'id' });
      await edit(s, (d) => { const i = d.c.findIndex((y) => y.id === c); if (i < 0) return false;
        if (act === 'hide') d.c[i].h = 2; else if (act === 'show') { d.c[i].h = 0; d.c[i].rp = []; d.c[i].why = []; } else if (act === 'delete') d.c.splice(i, 1); else return false; });
      return res.status(200).json({ ok: true });
    }
    if (!u || u.anon) return res.status(401).json({ error: 'sign_in' });
    if ((await getBans()).p[me]) return res.status(403).json({ error: 'banned' });

    if (op === 'post') {
      let t = clamp(b.t, 500); const bad = check(t); if (bad) return res.status(400).json({ error: bad });
      if (limited('p|' + me, 1, 8e3) || limited('ph|' + me, 30, 3600e3) || limited('pi|' + ip, 60, 3600e3)) return res.status(429).json({ error: 'slow_down' });
      t = soften(t);
      const L = t.replace(/[^\p{L}]/gu, ''); if (L.length > 12 && L === L.toUpperCase() && /[A-Z]/.test(L)) t = t.charAt(0) + t.slice(1).toLowerCase(); // no shouting
      const re = CID.test(String(b.re || '')) ? String(b.re) : '';
      const prof = display(u), id = newId();
      const d = await edit(s, (d) => {
        const last = d.c.filter((x) => x.pid === me).slice(-1)[0]; if (last && last.t === t && Date.now() - last.at < 600e3) return false; // double send
        d.c.push({ id, pid: me, n: prof.n, p: prof.p, t, at: Date.now(), re: re && d.c.some((x) => x.id === re) ? re : undefined, lk: [] });
        if (d.c.length > 3000) d.c.splice(0, d.c.length - 3000);
      });
      return res.status(200).json(Object.assign(pub(s, d, me), { posted: id }));
    }
    if (op === 'clike') {
      const c = String(b.c || ''); if (!CID.test(c)) return res.status(400).json({ error: 'id' });
      if (limited('cl|' + me, 200, 3600e3)) return res.status(429).json({ error: 'slow_down' });
      const on = !!b.on;
      const d = await edit(s, (d) => { const x = d.c.find((y) => y.id === c); if (!x) return false; x.lk = x.lk || []; const i = x.lk.indexOf(me); if (on && i < 0) x.lk.push(me); else if (!on && i > -1) x.lk.splice(i, 1); else return false; });
      return res.status(200).json(pub(s, d, me));
    }
    if (op === 'del') {
      const c = String(b.c || ''); if (!CID.test(c)) return res.status(400).json({ error: 'id' });
      const own = await isOwner(u);
      const d = await edit(s, (d) => { const i = d.c.findIndex((y) => y.id === c && (y.pid === me || own)); if (i < 0) return false; d.c.splice(i, 1); });
      return res.status(200).json(pub(s, d, me));
    }
    return res.status(400).json({ error: 'op' });
  } catch (e) { console.error('[vcomments]', e); return res.status(500).json({ error: 'server' }); }
};
