// Ibiza · Viral Hits page builder (Dec 2 2026). Called by viral-build.js with the pinned GitHub base URL.
// Writes public/viral/index.html, public/viral/<slug>.html, public/viral/a/*, public/viral/media/*,
// adds the pages (+ video entries) to the sitemap and injects the menu entry (viralnav) into the app pages.
// Adding a new viral blend (Dec 7 live sync) = push its file to media/ on branch viral-hits as <vocal>-x-<beat>[-vN].mp4|mp3 (+ same-name .jpg poster). Nothing else: the next app deploy adds it (details filled from the app's blend library) and a higher -vN or a video replaces the older cut. viral.json entries still win for titles/captions/order; "hide":true removes one.
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const SITE = 'https://ibizadj.app';
const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const iso = s => { const m = Math.round(s); return 'PT' + Math.floor(m / 60) + 'M' + (m % 60) + 'S'; };
const pic = (aid) => aid ? 'https://api.deezer.com/artist/' + aid + '/image?size=xl' : '';

module.exports = async function build(BASE, root, opt) {
  opt = opt || {};
  const get = async f => { const r = await fetch(BASE + f); if (!r.ok) throw new Error(f + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
  const pub = path.join(root, 'public'), out = path.join(pub, 'viral');
  fs.mkdirSync(path.join(out, 'a'), { recursive: true }); fs.mkdirSync(path.join(out, 'media'), { recursive: true });
  // LIVE SYNC (Dan Dec 7 'make viral dynamic, no statics'): code + styles stay pinned (BASE, sha-checked), but the
  // list + media come from the newest commit of branch viral-hits, so every app deploy shows every finished blend.
  // Any problem reading the live branch = falls back to the pinned commit.
  const live = await liveSnapshot(opt).catch(e => { console.log('[viral] live branch unreadable, using pinned list:', e.message); return null; });
  let DATA = live ? live.base : BASE, data;
  try { data = JSON.parse((await getAt(DATA, 'viral.json')).toString('utf8')); if (!Array.isArray(data.items)) throw new Error('no items'); }
  catch (e) { console.log('[viral] live viral.json bad, using pinned:', e.message); DATA = BASE; data = JSON.parse((await get('viral.json')).toString('utf8')); }
  const getD = f => getAt(DATA, f);
  const hidden = new Set(data.items.filter(x => x && x.slug && x.hide).map(x => x.slug));
  const items = data.items.filter(x => x && x.slug && x.media && !x.hide);
  if (live && DATA === live.base) autoSync(items, live.files, appBlends(pub), pub, hidden);
  // static assets
  const asset = {};
  for (const f of ['viral.css', 'viral.js', 'viralnav.js', 'viralnav.css', 'viralbs.js', 'viralbs.css', 'viralx.css', 'viralx.js', 'viralf.css', 'viralf.js', 'vcom.css', 'vcom.js', 'adm-vcom.js']) {
    const b = await get(f); fs.writeFileSync(path.join(out, 'a', f), b); asset[f] = sha1(b).slice(0, 8);
  }
  // media (sha-checked against viral.json; a bad file drops only that item)
  const ok = [];
  for (const it of items) {
    try {
      const b = await getD(it.media); if (b.length < 1000) throw new Error('tiny'); if (it.sha1 && sha1(b) !== it.sha1) throw new Error('sha');
      fs.writeFileSync(path.join(out, 'media', path.basename(it.media)), b);
      if (it.poster) { const p = await getD(it.poster); fs.writeFileSync(path.join(out, 'media', path.basename(it.poster)), p); }
      if (it.full) {
        try {
          const fb = await getD(it.full.media); if (it.full.sha1 && sha1(fb) !== it.full.sha1) throw new Error('full sha');
          fs.writeFileSync(path.join(out, 'media', path.basename(it.full.media)), fb);
          if (it.full.poster) fs.writeFileSync(path.join(out, 'media', path.basename(it.full.poster)), await getD(it.full.poster));
        } catch (e) { console.log('[viral] no full video', it.slug, e.message); delete it.full; }
      }
      if (it.wide) { // Dec 3: 16:9 textless cut of the same edit, for the clear desktop backdrop (media = 1080p, uhd = 4K for big fast screens)
        for (const k of ['media', 'uhd']) {
          if (!it.wide[k]) continue;
          try {
            const wb = await getD(it.wide[k]); const want = k === 'media' ? it.wide.sha1 : it.wide.uhd_sha1; if (want && sha1(wb) !== want) throw new Error('wide sha');
            fs.writeFileSync(path.join(out, 'media', path.basename(it.wide[k])), wb);
          } catch (e) { console.log('[viral] no wide', k, it.slug, e.message); delete it.wide[k]; }
        }
        if (!it.wide.media && !it.wide.uhd) delete it.wide;
      }
      if (it._dur) { const d = mediaDur(b); if (d) it.dur = d; if (it.hk == null || it.hk > (it.dur || 0) - 6) it.hk = Math.round(Math.min(20, (it.dur || 30) * .3) * 100) / 100; delete it._dur; } // auto items: length + a hook point for the megamix
      if (!it.dur) it.dur = 30;
      ok.push(it);
    } catch (e) { console.log('[viral] drop', it.slug, e.message); }
  }
  if (!ok.length) throw new Error('no items');
  // record covers for audio hits (Dec 3): real album art via Deezer at build time, self-hosted; never a black card
  const T = ms => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(ms) : undefined;
  const jget = async u => { const r = await fetch(u, { signal: T(7000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
  const clean = s => String(s || '').split(/\s*(?:\/|\(|\[)\s*/)[0].replace(/\*/g, '').trim();
  const lead = a => String(a || '').split(/\s*(?:&|,|\bft\.?|\bfeat\.?|×|\band\b)\s*/i)[0].trim();
  const svgCover = (a, s, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><defs><radialGradient id="g" cx="30%" cy="25%" r="95%"><stop offset="0" stop-color="hsl(${h} 85% 58%)"/><stop offset=".55" stop-color="hsl(${(h + 40) % 360} 70% 24%)"/><stop offset="1" stop-color="#050505"/></radialGradient><radialGradient id="v" cx="50%" cy="50%" r="50%"><stop offset=".3" stop-color="#1a1a1a"/><stop offset=".31" stop-color="#0a0a0a"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="1000" height="1000" fill="url(#g)"/><circle cx="720" cy="620" r="330" fill="url(#v)" opacity=".85"/>${[150, 200, 250, 300].map(r => `<circle cx="720" cy="620" r="${r}" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>`).join('')}<circle cx="720" cy="620" r="70" fill="hsl(${h} 85% 60%)"/><circle cx="720" cy="620" r="9" fill="#000"/><text x="70" y="140" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="34" letter-spacing="10" fill="#fff" fill-opacity=".85">IBIZA</text><text x="70" y="770" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="${a.length > 14 ? 60 : 84}" fill="#fff">${esc(a.toUpperCase().slice(0, 22))}</text><text x="70" y="850" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="44" fill="#fff" fill-opacity=".75">${esc(s.slice(0, 34))}</text></svg>`;
  const coverOf = async (side, it, key, h) => {
    const a = lead(side.artist), s = clean(side.song), qs = [`artist:"${a}" track:"${s}"`, `${a} ${s}`];
    let url = '';
    for (const q of qs) {
      try { const j = await jget('https://api.deezer.com/search?limit=5&q=' + encodeURIComponent(q)); const hit = (j.data || []).find(d => d.album && d.album.cover_xl); if (hit) { url = hit.album.cover_xl; break; } } catch (e) {}
    }
    if (!url) try { const j = await jget('https://api.deezer.com/search/artist?limit=1&q=' + encodeURIComponent(a)); if (j.data && j.data[0] && j.data[0].picture_xl) url = j.data[0].picture_xl; } catch (e) {}
    if (url) try {
      const r = await fetch(url, { signal: T(9000) }); const b = Buffer.from(await r.arrayBuffer());
      if (r.ok && b.length > 2000) { const f = 'cv-' + it.slug + '-' + key + '-' + sha1(b).slice(0, 6) + '.jpg'; fs.writeFileSync(path.join(out, 'media', f), b); return { f: '/viral/media/' + f, real: 1 }; }
    } catch (e) {}
    const f = 'cv-' + it.slug + '-' + key + '.svg'; fs.writeFileSync(path.join(out, 'media', f), svgCover(side.artist, side.song, h));
    return { f: '/viral/media/' + f, real: 0 };
  };
  await Promise.all(ok.filter(it => it.type !== 'video' || !it.poster).map(async (it, i) => {
    const h = (i * 47 + 300) % 360;
    const [v, b] = await Promise.all([coverOf(it.vocal, it, 'v', h), coverOf(it.beat, it, 'b', (h + 160) % 360)]);
    if (it.type === 'video') { it.poster = 'media/' + path.basename(v.f); return; } // auto-added video with no still: record cover is the poster
    it._cv = v.f; it._cb = b.f; it._cvr = v.real;
    console.log('[viral] cover', it.slug, v.real ? 'real' : 'made', b.real ? 'real' : 'made');
  }));
  const cv = it => it._cv || pic(it.vocal.aid), cb = it => it._cb || pic(it.beat.aid);
  const M = f => '/viral/media/' + path.basename(f);
  const TAG = it => it && it.official ? ' (Official teaser)' : ' (AI Blend)';
  const full = it => it.artists + ' · ' + it.title;
  const kids = it => (it.vocal.song + ' by ' + it.vocal.artist + ' on the ' + it.beat.song + ' beat by ' + it.beat.artist);

  const ICP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  const ISH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  const IBL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 9v6M8 6v12M12 10v4M16 7v10M20 10v4"/></svg>';

  const card = (it, i) => {
    const vid = it.type === 'video';
    const bg = vid ? M(it.poster) : cv(it);
    const stage = vid
      ? `<div class="vh-bgi" style="background-image:url('${esc(bg)}')"></div><video data-src="${M(it.media)}" poster="${M(it.poster)}" playsinline webkit-playsinline preload="none" aria-label="${esc(full(it))}"></video>`
      : `<div class="vh-bgi" style="background-image:url('${esc(bg)}')"></div><div class="vh-duo"><div class="vh-ph" style="background-image:url('${esc(cv(it))}')"></div><div class="vh-ph" style="background-image:url('${esc(cb(it))}')"></div></div><div class="vh-tint"></div><div class="vh-shade"></div>
<div class="vh-lab l"><small>Verse</small>${esc(it.vocal.artist)}<span>${esc(it.vocal.song)}</span></div><div class="vh-lab r"><small>Beat</small>${esc(it.beat.artist)}<span>${esc(it.beat.song)}</span></div>
<div class="vh-vin"><b>IBIZA</b></div><div class="vh-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><audio data-src="${M(it.media)}" preload="none"></audio>`;
    const acts = [`<button class="vh-b pp" type="button" aria-label="Play">${ICP}</button>`,
      it.blend ? `<a class="vh-b hot" href="/blend/${esc(it.blend)}">${IBL}Full blend</a>` : `<a class="vh-b hot" href="/#blend">${IBL}Make your own</a>`,
      `<button class="vh-b share" type="button">${ISH}Share</button>`].join('');
    return `<article class="vh-card ${vid ? 'video' : 'audio'}" id="${esc(it.slug)}" data-slug="${esc(it.slug)}" data-title="${esc(it.artists + ' – ' + it.title)}">
<div class="vh-stage">${stage}<span class="vh-play" aria-hidden="true">${ICP}</span></div>
<div class="vh-bar"><div class="vh-prog"><i></i></div><div class="vh-k">IBIZA${vid ? ' · Video' : ' · Audio'}${it.explicit ? ' <em>E</em>' : ''}<span class="vh-start">Tap the picture for sound</span></div>
<h2 class="vh-h">${esc(it.artists)}</h2><p class="vh-s">${esc(it.title)}</p><div class="vh-act">${acts}</div></div></article>`;
  };
  const list = ok.map((it, i) => `<li><a href="/viral/${esc(it.slug)}" data-slug="${esc(it.slug)}"><span class="n">${i + 1}</span><span class="t"><b>${esc(it.artists)}</b><span>${esc(it.title)}</span></span><span class="ty">${it.type === 'video' ? 'VIDEO' : 'AUDIO'}</span></a></li>`).join('');
  const names = [...new Set(ok.flatMap(it => [it.vocal.artist, it.beat.artist]))].filter(Boolean).slice(0, 14).join(', ');

  const page = (it) => {
    const url = SITE + '/viral/scroll';
    const title = 'Viral Hits · Scroll mode | IBIZA';
    const desc = it ? `${it.caption} Watch and listen free on Ibiza Viral Hits: ${kids(it)}, AI Blend.`
      : `Swipe through every viral AI Blend you've heard on TikTok and YouTube: ${names} and more. Free, no sign-up, audio and video.`;
    const img = it && it.poster ? SITE + M(it.poster) : it && it._cvr ? SITE + it._cv : SITE + '/card/ibiza-v8.jpg';
    const vidmeta = it && it.type === 'video' ? `<meta property="og:video" content="${SITE + M(it.media)}"><meta property="og:video:type" content="video/mp4"><meta property="og:video:width" content="720"><meta property="og:video:height" content="1280">` : '';
    const graph = [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Ibiza', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Viral Hits', item: SITE + '/viral' }].concat(it ? [{ '@type': 'ListItem', position: 3, name: it.artists + ' – ' + it.title, item: url }] : []) },
      { '@type': 'ItemList', name: 'Viral Hits · AI Blends', numberOfItems: ok.length, itemListElement: ok.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/viral/' + x.slug, name: x.artists + ' – ' + x.title + TAG(it) })) }];
    if (it) graph.push(it.type === 'video'
      ? { '@type': 'VideoObject', name: it.artists + ' – ' + it.title + TAG(it), description: it.caption, thumbnailUrl: SITE + M(it.poster), contentUrl: SITE + M(it.media), uploadDate: it.added, duration: iso(it.dur), embedUrl: url }
      : { '@type': 'MusicRecording', name: it.title + TAG(it), byArtist: [it.vocal.artist, it.beat.artist].map(n => ({ '@type': 'MusicGroup', name: n })), duration: iso(it.dur), url, audio: { '@type': 'AudioObject', contentUrl: SITE + M(it.media), encodingFormat: 'audio/mpeg' } });
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta name="theme-color" content="#0b0714">
<meta property="og:type" content="${it && it.type === 'video' ? 'video.other' : 'website'}"><meta property="og:site_name" content="Ibiza"><meta property="og:title" content="${esc(it ? it.artists + ' – ' + it.title + TAG(it) : 'Viral Hits · AI Blends from TikTok & YouTube')}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}">${vidmeta}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(it ? it.artists + ' – ' + it.title + TAG(it) : 'Viral Hits · Ibiza')}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/viral/a/viral.css?v=${asset['viral.css']}">
<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@graph': graph })}</script></head>
<body data-start="${it ? esc(it.slug) : ''}">
<header class="vh-top"><a class="vh-logo" href="/" aria-label="Ibiza home"><i></i><span>IBIZA</span></a><h1 class="vh-ttl"><b>Viral Hits</b><small>${ok.length} viral blends</small></h1><span class="vh-sp"></span><a class="vh-open" href="/">Open the DJ</a></header>
<div class="vh-wrap">
<aside class="vh-side l"><h2 style="font-size:26px;line-height:1.1;margin:6px 0 10px">The blends <b style="background:linear-gradient(90deg,#ffb347,#ff4fa3);-webkit-background-clip:text;background-clip:text;color:transparent">everyone's hearing</b></h2>
<p>Every viral blend from IBIZA in one place: the mashups going round TikTok, YouTube Shorts and Reels. Swipe up for the next one, tap for sound.</p>
<p>Each blend locks a verse to a beat at the same tempo, so it sounds like one record. Like one? Make your own in Blend Studio, free.</p>
<h3>Also on Ibiza</h3><p><a href="/">The DJ</a> · <a href="/blend/">All blends</a> · <a href="/dj/">All DJs</a> · <a href="/artist/">Artists A–Z</a> · <a href="/youtube">YouTube</a></p></aside>
<main class="vh-feed" id="vh-feed" aria-label="Viral Hits feed">
${ok.map(card).join('\n')}
<article class="vh-card vh-end"><div class="vh-stage"><div><h2>You heard them all</h2><p>New viral blends land here first. Make your own, or let the IBIZA DJ keep the party going.</p>
<div class="vh-act"><a class="vh-b hot" href="/#blend">${IBL}Make your own blend</a><a class="vh-b" href="/">Open the DJ</a><a class="vh-b" href="/viral">Back to the top</a></div></div></div></article>
</main>
<aside class="vh-side r"><h3>All viral hits</h3><ol class="vh-list">${list}</ol></aside>
</div>
<script src="/viral/a/viral.js?v=${asset['viral.js']}" defer></script></body></html>`;
  };
  // ---------- v2: candy-house home + one watch page per video ----------
  const ISND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const flowTag = fs.existsSync(path.join(pub, 'flow.js')) ? '<script src="/flow.js?v=1" defer></script>' : ''; // crackle/smoothness governor (Dec 3)
  const vx = `<link rel="stylesheet" href="/viral/a/viralx.css?v=${asset['viralx.css']}">`;
  const vcom = `<link rel="stylesheet" href="/viral/a/vcom.css?v=${asset['vcom.css']}"><script src="/viral/a/vcom.js?v=${asset['vcom.js']}" defer></script>`; // likes + comments (Dec 3)
  const vxjs = `<script src="/viral/a/viralx.js?v=${asset['viralx.js']}" defer></script>` + vcom;
  const IHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  const ICM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c5.2 0 9 3.4 9 7.7s-3.8 7.7-9 7.7c-1 0-2-.1-2.9-.4L4.5 20.6l1.2-3.9C4 15.3 3 13.4 3 11.2 3 6.9 6.8 3.5 12 3.5z"/></svg>';
  const vf = mode => `<div id="vf" class="vf" data-mode="${mode}"${mode === 'home' ? ' hidden' : ''}></div><link rel="stylesheet" href="/viral/a/viralf.css?v=${asset['viralf.css']}"><script src="/viral/a/viralf.js?v=${asset['viralf.js']}" defer></script>`;
  // every device opens /viral straight into the IBIZA DJ feed (decided before first paint; ?feed=0 or the Browse tab turns it off)
  const vfflag = `<script>(function(){try{var q=location.search;if(/[?&]feed=0/.test(q)||(!/[?&]feed=1/.test(q)&&sessionStorage.getItem('ibz.vf.browse')))return}catch(_){}document.documentElement.classList.add('vf-on')})()</script>`;
  const top = on => `<header class="vx-top"><a class="vx-logo" href="/" aria-label="Ibiza home">IBIZA</a><nav class="vx-nav"><a href="/viral"${on === 'home' ? ' class="on"' : ''}>Viral Hits</a><a href="/viral/scroll"${on === 'scroll' ? ' class="on"' : ''}>For you</a><a href="/blend/">Blends</a></nav><span class="vx-sp"></span><a class="vx-cta" href="/">Open the DJ</a></header>`;
  const head = (title, desc, url, img, extra) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta name="theme-color" content="#09060f">
<meta property="og:site_name" content="Ibiza"><meta property="og:title" content="${esc(title.replace(/ \| .*$/, ''))}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}">${extra || ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title.replace(/ \| .*$/, ''))}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<link rel="icon" href="/favicon.ico">${flowTag}${vx}`;
  const poster = it => it.full && it.full.poster ? M(it.full.poster) : it.poster ? M(it.poster) : cv(it);
  const cap = it => `<b>${esc(it.artists)}</b><span>${esc(it.title)}</span>`;
  const E = it => it.explicit ? '<em title="Explicit">E</em>' : '';
  const tall = it => `<a class="vx-c tall" href="/viral/${esc(it.slug)}" data-prev="1" data-st="8"><span class="m"><i class="pic" style="background-image:url('${esc(M(it.poster))}')"></i><video data-src="${M(it.media)}" muted playsinline webkit-playsinline loop preload="none"></video>${E(it)}</span>${cap(it)}</a>`;
  const wide = it => `<a class="vx-c wide" href="/viral/${esc(it.slug)}" data-prev="1" data-st="40"><span class="m"><i class="pic" style="background-image:url('${esc(M(it.full.poster || it.poster))}')"></i><video data-src="${M(it.full.media)}" muted playsinline webkit-playsinline loop preload="none"></video>${E(it)}</span>${cap(it)}</a>`;
  const sq = it => `<a class="vx-c sq" href="/viral/${esc(it.slug)}"><span class="m duo"><i style="background-image:url('${esc(cv(it))}')"></i><i style="background-image:url('${esc(cb(it))}')"></i><u>${ICP}</u>${E(it)}</span>${cap(it)}</a>`;
  const vids = ok.filter(it => it.type === 'video'), fulls = ok.filter(it => it.full), auds = ok.filter(it => it.type !== 'video');
  const row = (h, sub, list, fn, more) => list.length ? `<section class="vx-sec"><div class="vx-sh"><h2>${h}</h2>${sub ? `<small>${sub}</small>` : ''}${more || ''}</div><div class="vx-row">${list.map(fn).join('')}</div></section>` : '';
  const artists = [...new Set(ok.flatMap(it => [it.vocal.artist, it.beat.artist]))].filter(Boolean);
  const firstBy = a => ok.find(it => it.vocal.artist === a || it.beat.artist === a);

  const home = () => {
    const url = SITE + '/viral';
    const feat = fulls.concat(vids.filter(v => !v.full)).slice(0, 6);
    const slides = feat.map((it, i) => {
      const d = it.full ? M(it.full.media) : M(it.media), pd = it.full ? M(it.full.poster || it.poster) : M(it.poster);
      const m = it.type === 'video' ? M(it.media) : d, pm = it.type === 'video' ? M(it.poster) : pd;
      return `<div class="vx-hslide${it.full ? '' : ' tall'}${i ? '' : ' on'}" data-slug="${esc(it.slug)}" data-a="${esc(it.artists)}" data-t="${esc(it.title)}" data-d="${d}" data-m="${m}" data-pd="${pd}" data-pm="${pm}">${it.full ? '' : `<i class="bg" style="background-image:url('${esc(pd)}')"></i>`}<video muted playsinline webkit-playsinline preload="${i ? 'none' : 'auto'}"${i ? '' : ' autoplay'}></video></div>`;
    }).join('');
    const f0 = feat[0] || ok[0];
    const desc = `Watch every viral blend from IBIZA: ${artists.slice(0, 12).join(', ')} and more. Full videos, shorts and audio, free.`;
    return head('Viral Hits: the blends everyone is watching | IBIZA', desc, url, SITE + (f0.poster ? M(f0.poster) : '/card/ibiza-v8.jpg'), '<meta property="og:type" content="website">') +
`<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'IBIZA Viral Hits', numberOfItems: ok.length, itemListElement: ok.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/viral/' + x.slug, name: x.artists + ' – ' + x.title })) })}</script></head>
${vfflag}<body class="vx vx-home">${vf('home').replace(' hidden', '')}${top('home')}
<section class="vx-hero" aria-label="Now playing"><div class="vx-hstage">${slides}<i class="vx-hgrad"></i></div>
<script>(function(){if(document.documentElement.classList.contains('vf-on'))return;var s=document.querySelector('.vx-hslide'),v=s&&s.querySelector('video');if(!v)return;var m=matchMedia('(max-width:720px)').matches;v.poster=m?s.dataset.pm:s.dataset.pd;v.src=m?s.dataset.m:s.dataset.d;v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){})})()</script>
<div class="vx-hmeta"><span class="vx-kick">Now playing</span><h1 class="vx-h1">${esc(f0.artists)}</h1><p class="vx-h2">${esc(f0.title)}</p>
<div class="vx-hact"><a class="vx-b go vx-watchbtn" href="/viral/${esc(f0.slug)}">${ICP}Watch</a><button class="vx-b vx-snd" type="button">${ISND}<span>Sound on</span></button></div>
<div class="vx-dots">${feat.map((it, i) => `<button type="button" aria-label="${esc(it.artists)}"${i ? '' : ' class="on"'}><i></i></button>`).join('')}</div></div></section>
<div class="vx-body">
${row('Trending', 'the cuts going round TikTok, Reels and Shorts', vids, tall, '<a href="/viral/scroll">Play all</a>')}
${row('Full music videos', 'start to finish', fulls, wide)}
${row('Audio blends', '', auds, sq)}
<section class="vx-sec"><div class="vx-sh"><h2>Artists</h2><small>${artists.length} on Viral Hits</small></div><p class="vx-idx">${artists.map((a, i) => `<span><a href="/viral/${esc(firstBy(a).slug)}">${esc(a)}</a>${i < artists.length - 1 ? '<i>/</i>' : ''}</span>`).join(' ')}</p></section>
</div>
<footer class="vx-foot"><span class="vx-wm">IBIZA</span><span>Viral Hits. New blends land here first.</span><span><a href="/viral/scroll">Play all</a> · <a href="/">Open the DJ</a> · <a href="/blend/">All blends</a> · <a href="/youtube">YouTube</a></span></footer>
${vxjs}</body></html>`;
  };

  const watch = it => {
    const url = SITE + '/viral/' + it.slug, vid = it.type === 'video';
    const name = it.artists + ' – ' + it.title;
    const desc = (it.caption || name) + ' Watch the full video free on IBIZA Viral Hits.';
    const pz = (!it.poster && !it.full && !it._cvr) ? '/card/ibiza-v8.jpg' : poster(it), img = /^https?:/.test(pz) ? pz : SITE + pz;
    const ogv = it.full ? { src: M(it.full.media), w: 1280, h: 720 } : vid ? { src: M(it.media), w: 720, h: 1280 } : null;
    const extra = '<meta property="og:type" content="' + (ogv ? 'video.other' : 'music.song') + '">' + (ogv ? `<meta property="og:video" content="${SITE + ogv.src}"><meta property="og:video:type" content="video/mp4"><meta property="og:video:width" content="${ogv.w}"><meta property="og:video:height" content="${ogv.h}">` : '');
    const players = [];
    if (it.full) players.push(['full', `<div class="vx-player wide" data-kind="full"><i class="bg" style="background-image:url('${esc(M(it.full.poster || it.poster))}')"></i><video data-src="${M(it.full.media)}" poster="${M(it.full.poster || it.poster)}" controls playsinline webkit-playsinline preload="metadata"></video></div>`, 'Full video']);
    if (vid) players.push(['short', `<div class="vx-player tall" data-kind="short"${players.length ? ' hidden' : ''}><i class="bg" style="background-image:url('${esc(M(it.poster))}')"></i><video data-src="${M(it.media)}" poster="${M(it.poster)}" controls playsinline webkit-playsinline preload="metadata" loop></video></div>`, 'Short']);
    if (!vid) players.push(['audio', `<div class="vx-player audio" data-kind="audio"${players.length ? ' hidden' : ''}><i class="bg" style="background-image:url('${esc(cv(it))}')"></i><span class="rec"><b class="disc"><i style="background-image:url('${esc(cb(it))}')"></i></b><i class="slv" style="background-image:url('${esc(cv(it))}')"></i></span><i class="vin" role="button" aria-label="Play">${ICP}</i><audio data-src="${M(it.media)}" controls preload="none"></audio></div>`, 'Audio']);
    const graph = [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Ibiza', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Viral Hits', item: SITE + '/viral' }, { '@type': 'ListItem', position: 3, name, item: url }] }];
    graph.push(ogv ? { '@type': 'VideoObject', name: name + TAG(it), description: it.caption, thumbnailUrl: img, contentUrl: SITE + ogv.src, uploadDate: it.added, duration: iso(it.full ? it.full.dur : it.dur), embedUrl: url }
      : { '@type': 'MusicRecording', name: it.title + TAG(it), byArtist: [it.vocal.artist, it.beat.artist].map(n => ({ '@type': 'MusicGroup', name: n })), duration: iso(it.dur), url, audio: { '@type': 'AudioObject', contentUrl: SITE + M(it.media), encodingFormat: 'audio/mpeg' } });
    const rest = ok.filter(x => x !== it), same = rest.filter(x => [x.vocal.artist, x.beat.artist].some(a => a === it.vocal.artist || a === it.beat.artist));
    const card = x => x.type === 'video' ? tall(x) : sq(x);
    return head(name + ' | IBIZA Viral Hits', desc, url, img, extra) + `<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@graph': graph })}</script></head>
<body class="vx">${top('')}
<main class="vx-watch">${players.map(p => p[1]).join('')}
${players.length > 1 ? `<div class="vx-tabs">${players.map((p, i) => `<button type="button" data-kind="${p[0]}"${i ? '' : ' class="on"'}>${p[2]}</button>`).join('')}</div>` : ''}
<button class="vx-b vx-note" type="button">${ISND}<span>Sound on</span></button>
<div class="vx-wmeta"><span class="vx-kick">IBIZA Viral Hits${it.explicit ? ' · Explicit' : ''}</span><h1>${esc(it.artists)}</h1><p>${esc(it.title)}</p>${it.caption ? `<p class="cap">${esc(it.caption)}</p>` : ''}
<div class="vx-wact"><button class="vx-b vx-like" type="button" data-vc-like="${esc(it.slug)}" aria-label="Like">${IHE}<span>Like</span><em data-vc-s="${esc(it.slug)}" data-vc-k="l"></em></button><a class="vx-b vx-cmb" href="#comments">${ICM}<span>Comments</span><em data-vc-s="${esc(it.slug)}" data-vc-k="c"></em></a><button class="vx-b go vx-share" type="button" data-url="${url}" data-title="${esc(name)}">${ISH}<span>Share</span></button><a class="vx-b" href="/viral">${ICP}More viral hits</a><a class="vx-b" href="/#blend">${IBL}Make your own</a></div></div></main>
<section class="vx-cm" id="comments" data-vc-s="${esc(it.slug)}" aria-label="Comments"><noscript>Turn on JavaScript to read the comments.</noscript></section>
${same.length ? row('More from these artists', '', same, card) : ''}
${row('Up next', 'keep it going', rest.filter(x => !same.includes(x)).concat(same).slice(0, 14), card, '<a href="/viral/scroll">Play all</a>')}
<footer class="vx-foot"><span class="vx-wm">IBIZA</span><span>Viral Hits</span><span><a href="/viral">All viral hits</a> · <a href="/viral/scroll">Play all</a> · <a href="/">Open the DJ</a></span></footer>
${vxjs}</body></html>`;
  };
  fs.writeFileSync(path.join(out, 'a', 'feed.json'), JSON.stringify({ v: 1, items: ok.map((it, i) => ({ slug: it.slug, type: it.type, artists: it.artists, title: it.title, va: it.vocal.artist, ba: it.beat.artist, rank: i, img: it.poster ? M(it.poster) : cv(it), img2: it.poster ? undefined : cb(it), src: M(it.media), dur: it.dur, hk: it.hk, bpm: it.bpm, explicit: !!it.explicit, full: it.full ? 1 : undefined, wide: it.wide && it.wide.media ? M(it.wide.media) : undefined, wide2: it.wide && it.wide.uhd ? M(it.wide.uhd) : undefined })) }));
  const scroll = () => {
    const url = SITE + '/viral/scroll', f0 = vids[0] || ok[0];
    const desc = `Nonstop viral blends from IBIZA, one after another like TikTok: ${artists.slice(0, 10).join(', ')} and more. Free.`;
    return head('Viral Hits · For you | IBIZA', desc, url, SITE + (f0.poster ? M(f0.poster) : '/card/ibiza-v8.jpg'), '<meta property="og:type" content="website">') + `</head>
<body class="vx">${vf('scroll')}${vcom}
<noscript><main class="vx-body"><h1>IBIZA Viral Hits</h1><ol>${ok.map(x => `<li><a href="/viral/${esc(x.slug)}">${esc(x.artists)} – ${esc(x.title)}</a></li>`).join('')}</ol></main></noscript></body></html>`;
  };
  fs.writeFileSync(path.join(out, 'scroll.html'), scroll());
  fs.writeFileSync(path.join(out, 'index.html'), home());
  for (const it of ok) fs.writeFileSync(path.join(out, it.slug + '.html'), watch(it));

  // sitemap: page urls + video entries
  const sm = path.join(pub, 'sitemap.xml');
  if (fs.existsSync(sm)) {
    let s = fs.readFileSync(sm, 'utf8');
    if (!s.includes('/viral<')) {
      if (!/xmlns:video=/.test(s)) s = s.replace(/<urlset\b/, '<urlset xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"');
      const x = e => esc(e);
      const urls = [`<url><loc>${SITE}/viral</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`, `<url><loc>${SITE}/viral/scroll</loc><changefreq>daily</changefreq></url>`].concat(ok.map(it => `<url><loc>${SITE}/viral/${it.slug}</loc>` + (it.type === 'video'
        ? `<video:video><video:thumbnail_loc>${SITE + M(it.poster)}</video:thumbnail_loc><video:title>${x(it.artists + ' – ' + it.title + TAG(it))}</video:title><video:description>${x(it.caption)}</video:description><video:content_loc>${SITE + M(it.media)}</video:content_loc><video:duration>${Math.round(it.dur)}</video:duration><video:family_friendly>${it.explicit ? 'no' : 'yes'}</video:family_friendly></video:video>` : '') + '</url>'));
      s = s.replace(/<\/urlset>\s*$/, urls.join('') + '</urlset>');
      fs.writeFileSync(sm, s);
    }
  }
  // menu entry on the app pages
  const tag = `<link rel="stylesheet" href="/viral/a/viralnav.css?v=${asset['viralnav.css']}"><script src="/viral/a/viralnav.js?v=${asset['viralnav.js']}" defer></script>`;
  let n = 0;
  for (const f of ['index.html', 'gallery.html', 'artists.html', 'videos.html', 'photos.html']) {
    const p = path.join(pub, f); if (!fs.existsSync(p)) continue;
    let s = fs.readFileSync(p, 'utf8'); if (s.includes('/viralnav.js') || !s.includes('</body>')) continue;
    s = s.replace(/<\/body>(?![\s\S]*<\/body>)/, tag + '</body>'); fs.writeFileSync(p, s); n++;
  }
  // Viral Hits shelf inside Blend Studio (index.html only)
  let bs = 0;
  { const p = path.join(pub, 'index.html');
    if (fs.existsSync(p)) { let s = fs.readFileSync(p, 'utf8');
      if (!s.includes('/viralbs.js') && s.includes('</body>')) {
        s = s.replace(/<\/body>(?![\s\S]*<\/body>)/, `<link rel="stylesheet" href="/viral/a/viralbs.css?v=${asset['viralbs.css']}"><script src="/viral/a/viralbs.js?v=${asset['viralbs.js']}" defer></script></body>`);
        fs.writeFileSync(p, s); bs = 1; } } }
  // comment moderation inside the private /admin dashboard
  let adm = 0;
  { const p = path.join(pub, 'adm-ui', 'index.html');
    if (fs.existsSync(p)) { let s = fs.readFileSync(p, 'utf8');
      if (!s.includes('/viral/a/adm-vcom.js') && s.includes('</body>')) { s = s.replace(/<\/body>(?![\s\S]*<\/body>)/, `<script src="/viral/a/adm-vcom.js?v=${asset['adm-vcom.js']}" defer></script></body>`); fs.writeFileSync(p, s); adm = 1; } } }
  // no dead ends (Dec 7): an old or not-yet-made /viral/<slug> link lands on the live feed, never a blank 404
  try {
    const nf = path.join(pub, '404.html'), go = `<script>(function(){var p=location.pathname;if(p.indexOf('/viral/')===0&&!/^.viral.(media|a)./.test(p)){location.replace('/viral');}})()</script>`;
    if (fs.existsSync(nf)) { let h = fs.readFileSync(nf, 'utf8'); if (!h.includes("location.replace('/viral')")) fs.writeFileSync(nf, h.replace(/<head[^>]*>/i, m => m + go)); }
    else fs.writeFileSync(nf, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>IBIZA</title>${go}<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#050505;color:#fff;font:600 17px system-ui,sans-serif;text-align:center}a{color:#fff;background:#ff4fa3;padding:12px 22px;border-radius:99px;text-decoration:none;display:inline-block;margin-top:14px}</style></head><body><div><div style="letter-spacing:.4em;font-size:13px;opacity:.7">IBIZA</div><p>That page moved.</p><a href="/">Open the DJ</a> <a href="/viral" style="background:#222">Viral Hits</a></div><script>setTimeout(function(){location.replace('/')},4000)</script></body></html>`);
  } catch (e) { console.log('[viral] 404 step', e.message); }
  console.log('[viral] ok', ok.length, 'items, nav in', n, 'pages, studio shelf', bs, 'comment moderation', adm);
};

// ---------- live sync helpers (Dec 7) ----------
const REPO = '2badagoldman/ibiza-', BRANCH = 'viral-hits';
async function getAt(base, f) { const r = await fetch(base + f); if (!r.ok) throw new Error(f + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); }
async function liveSnapshot(opt) {
  if (opt.live === false) throw new Error('off');
  const H = { 'User-Agent': 'ibiza-build', Accept: 'application/vnd.github+json' };
  const T = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(10000) : undefined;
  const c = await fetch(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`, { headers: H, signal: T }); if (!c.ok) throw new Error('head ' + c.status);
  const sha = (await c.json()).sha; if (!/^[0-9a-f]{40}$/.test(sha || '')) throw new Error('head sha');
  const t = await fetch(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`, { headers: H, signal: T }); if (!t.ok) throw new Error('tree ' + t.status);
  const tj = await t.json();
  const files = (tj.tree || []).filter(x => x.type === 'blob' && /^viral\/media\/[^/]+$/.test(x.path)).map(x => ({ name: x.path.slice(12), size: x.size }));
  console.log('[viral] live branch', BRANCH, sha.slice(0, 8), files.length, 'media files');
  return { base: `https://raw.githubusercontent.com/${REPO}/${sha}/viral/`, sha, files };
}
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '');
const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// the app's own blend library (public/aiblends.js, after every earlier build step patched it)
function appBlends(pub) {
  const m = new Map();
  try {
    const s = fs.readFileSync(path.join(pub, 'aiblends.js'), 'utf8'), i = s.indexOf('var BLENDS = ['); if (i < 0) return m;
    let d = 0, j = i + 13, q = 0;
    for (; j < s.length; j++) { const ch = s[j]; if (q) { if (ch === '\\') j++; else if (ch === q) q = 0; continue; } if (ch === '"' || ch === "'") q = ch; else if (ch === '[') d++; else if (ch === ']' && !--d) break; }
    for (const b of JSON.parse(s.slice(i + 13, j + 1))) if (b && b.vn && b.bn) m.set(norm(b.vn + 'x' + b.bn), b);
  } catch (e) { console.log('[viral] app blends unreadable', e.message); }
  return m;
}
const MEDIA_RE = /^(.+?)(?:-v(\d+))?\.(mp4|mp3|m4a)$/i, SKIP_RE = /-(wide|wide4k|full|uhd|src|raw|master|clean|tmp)(-|\.|$)|^cv-|\d{3,4}x\d{3,4}/i;
// mp4/m4a duration from the mvhd box; mp3 from the first frame's bitrate
function mediaDur(b) {
  try {
    const k = b.indexOf('mvhd');
    if (k > 3) { const v = b[k + 4]; const ts = v === 1 ? b.readUInt32BE(k + 24) : b.readUInt32BE(k + 16); const du = v === 1 ? Number(b.readBigUInt64BE(k + 28)) : b.readUInt32BE(k + 20); if (ts) return Math.round(du / ts * 10) / 10; }
    let o = 0; if (b.slice(0, 3).toString() === 'ID3') o = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127));
    for (; o < Math.min(b.length - 4, 200000); o++) if (b[o] === 255 && (b[o + 1] & 0xE0) === 0xE0) {
      const br = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][b[o + 2] >> 4]; if (br) return Math.round((b.length - o) * 8 / (br * 1000) * 10) / 10;
    }
  } catch (e) {}
  return 0;
}
function autoSync(items, files, blends, pub, hidden) {
  const ver = n => { const m = MEDIA_RE.exec(n); return m ? +(m[2] || 0) : 0; };
  const isVid = n => /\.mp4$/i.test(n);
  const groups = new Map(); // base name -> newest media file
  for (const f of files) {
    const m = MEDIA_RE.exec(f.name); if (!m || SKIP_RE.test(f.name) || f.size < 1000) continue;
    const g = groups.get(m[1]), better = !g || (isVid(f.name) && !isVid(g.name)) || (isVid(f.name) === isVid(g.name) && ver(f.name) > ver(g.name));
    if (better) groups.set(m[1], f);
  }
  const used = new Set();
  // 1) newer cut of a listed blend (higher -vN, or a video replacing an audio card) swaps in by itself (Dan's auto-swap rule)
  for (const it of items) {
    const cur = path.basename(it.media), m = MEDIA_RE.exec(cur), keys = [...new Set([it.slug, m && m[1]].filter(Boolean))];
    for (const k of keys) {
      const f = groups.get(k); if (!f) continue; used.add(k);
      if (f.name === cur) continue;
      const up = (isVid(f.name) && it.type !== 'video') || (isVid(f.name) === (it.type === 'video') && ver(f.name) > ver(cur) && (k === (m && m[1]) || k === it.slug));
      if (!up) continue;
      console.log('[viral] auto-swap', it.slug, cur, '->', f.name);
      it.media = 'media/' + f.name; delete it.sha1; it.bytes = f.size; it._dur = 1;
      const jpg = f.name.replace(/\.(mp4|mp3|m4a)$/i, '.jpg');
      if (isVid(f.name)) { it.type = 'video'; it.poster = files.some(x => x.name === jpg) ? 'media/' + jpg : undefined; delete it.poster_sha1; delete it.wide; }
    }
  }
  // 2) a blend file on the branch with no entry yet becomes a card by itself, filled in from the app's blend library
  const fresh = [];
  for (const [base, f] of groups) {
    if (used.has(base) || hidden.has(base) || items.some(x => x.slug === base)) continue;
    const b = blends.get(norm(base.replace(/-x-/g, 'x'))) || null;
    if (!b && !/-x-/.test(base)) continue; // only blend-named files (vocal-x-beat) or ones the app knows
    const words = base.split('-x-').map(w => w.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()));
    const vocal = b ? { artist: b.va, song: b.vn } : { artist: '', song: words[0] }, beat = b ? { artist: b.ba, song: b.bn } : { artist: '', song: words[1] || words[0] };
    const jpg = f.name.replace(/\.(mp4|mp3|m4a)$/i, '.jpg');
    const blendPage = b && [path.join(pub, 'blend', base + '.html'), path.join(pub, 'blend', base, 'index.html')].some(p => fs.existsSync(p)) ? base : undefined;
    fresh.push({
      slug: base, type: isVid(f.name) ? 'video' : 'audio', auto: 1,
      artists: b ? b.va + ' × ' + b.ba : words.join(' × '), title: vocal.song + ' on the ' + beat.song + ' beat', vocal, beat,
      caption: b ? `${b.va}'s ${b.vn} on ${b.ba}'s ${b.bn}. ${b.d || ''}`.trim() : `${words.join(' × ')}: a new IBIZA blend.`,
      media: 'media/' + f.name, bytes: f.size, explicit: false, added: new Date().toISOString().slice(0, 10),
      poster: isVid(f.name) && files.some(x => x.name === jpg) ? 'media/' + jpg : undefined,
      bpm: b && (b.bt || b.vt) || undefined, blend: blendPage, _dur: 1
    });
  }
  if (fresh.length) { items.splice(Math.min(2, items.length), 0, ...fresh.sort((a, b) => (b.type === 'video') - (a.type === 'video'))); console.log('[viral] auto-added', fresh.map(x => x.slug).join(', ')); }
}
module.exports._t = { autoSync, appBlends, mediaDur, MEDIA_RE, SKIP_RE };
