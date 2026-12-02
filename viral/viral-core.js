// Ibiza · Viral Hits page builder (Dec 2 2026). Called by viral-build.js with the pinned GitHub base URL.
// Writes public/viral/index.html, public/viral/<slug>.html, public/viral/a/*, public/viral/media/*,
// adds the pages (+ video entries) to the sitemap and injects the menu entry (viralnav) into the app pages.
// Adding a new viral blend = add its file to media/ and one entry to viral.json on the viral-hits branch, then bump the pinned commit.
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const SITE = 'https://ibizadj.app';
const sha1 = b => crypto.createHash('sha1').update(b).digest('hex');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const iso = s => { const m = Math.round(s); return 'PT' + Math.floor(m / 60) + 'M' + (m % 60) + 'S'; };
const pic = (aid) => aid ? 'https://api.deezer.com/artist/' + aid + '/image?size=xl' : '';

module.exports = async function build(BASE, root) {
  const get = async f => { const r = await fetch(BASE + f); if (!r.ok) throw new Error(f + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
  const pub = path.join(root, 'public'), out = path.join(pub, 'viral');
  fs.mkdirSync(path.join(out, 'a'), { recursive: true }); fs.mkdirSync(path.join(out, 'media'), { recursive: true });
  const data = JSON.parse((await get('viral.json')).toString('utf8'));
  const items = data.items.filter(x => x && x.slug && x.media);
  // static assets
  const asset = {};
  for (const f of ['viral.css', 'viral.js', 'viralnav.js', 'viralnav.css', 'viralbs.js', 'viralbs.css']) {
    const b = await get(f); fs.writeFileSync(path.join(out, 'a', f), b); asset[f] = sha1(b).slice(0, 8);
  }
  // media (sha-checked against viral.json; a bad file drops only that item)
  const ok = [];
  for (const it of items) {
    try {
      const b = await get(it.media); if (it.sha1 && sha1(b) !== it.sha1) throw new Error('sha');
      fs.writeFileSync(path.join(out, 'media', path.basename(it.media)), b);
      if (it.poster) { const p = await get(it.poster); fs.writeFileSync(path.join(out, 'media', path.basename(it.poster)), p); }
      ok.push(it);
    } catch (e) { console.log('[viral] drop', it.slug, e.message); }
  }
  if (!ok.length) throw new Error('no items');
  const M = f => '/viral/media/' + path.basename(f);
  const full = it => it.artists + ' · ' + it.title;
  const kids = it => (it.vocal.song + ' by ' + it.vocal.artist + ' on the ' + it.beat.song + ' beat by ' + it.beat.artist);

  const ICP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  const ISH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  const IBL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 9v6M8 6v12M12 10v4M16 7v10M20 10v4"/></svg>';

  const card = (it, i) => {
    const vid = it.type === 'video';
    const bg = vid ? M(it.poster) : pic(it.vocal.aid);
    const stage = vid
      ? `<div class="vh-bgi" style="background-image:url('${esc(bg)}')"></div><video data-src="${M(it.media)}" poster="${M(it.poster)}" playsinline webkit-playsinline preload="none" aria-label="${esc(full(it))}"></video>`
      : `<div class="vh-bgi" style="background-image:url('${esc(bg)}')"></div><div class="vh-duo"><div class="vh-ph" style="background-image:url('${esc(pic(it.vocal.aid))}')"></div><div class="vh-ph" style="background-image:url('${esc(pic(it.beat.aid))}')"></div></div><div class="vh-tint"></div><div class="vh-shade"></div>
<div class="vh-lab l"><small>Verse</small>${esc(it.vocal.artist)}<span>${esc(it.vocal.song)}</span></div><div class="vh-lab r"><small>Beat</small>${esc(it.beat.artist)}<span>${esc(it.beat.song)}</span></div>
<div class="vh-vin"><b>IBIZA</b></div><div class="vh-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><audio data-src="${M(it.media)}" preload="none"></audio>`;
    const acts = [`<button class="vh-b pp" type="button" aria-label="Play">${ICP}</button>`,
      it.blend ? `<a class="vh-b hot" href="/blend/${esc(it.blend)}">${IBL}Full blend</a>` : `<a class="vh-b hot" href="/#blend">${IBL}Make your own</a>`,
      `<button class="vh-b share" type="button">${ISH}Share</button>`].join('');
    return `<article class="vh-card ${vid ? 'video' : 'audio'}" id="${esc(it.slug)}" data-slug="${esc(it.slug)}" data-title="${esc(it.artists + ' – ' + it.title)}">
<div class="vh-stage">${stage}<span class="vh-play" aria-hidden="true">${ICP}</span></div>
<div class="vh-bar"><div class="vh-prog"><i></i></div><div class="vh-k">AI Blend${vid ? ' · Video' : ' · Audio'}${it.explicit ? ' <em>E</em>' : ''}<span class="vh-start">Tap the picture for sound</span></div>
<h2 class="vh-h">${esc(it.artists)}</h2><p class="vh-s">${esc(it.title)}</p><div class="vh-act">${acts}</div></div></article>`;
  };
  const list = ok.map((it, i) => `<li><a href="/viral/${esc(it.slug)}" data-slug="${esc(it.slug)}"><span class="n">${i + 1}</span><span class="t"><b>${esc(it.artists)}</b><span>${esc(it.title)}</span></span><span class="ty">${it.type === 'video' ? 'VIDEO' : 'AUDIO'}</span></a></li>`).join('');
  const names = [...new Set(ok.flatMap(it => [it.vocal.artist, it.beat.artist]))].slice(0, 14).join(', ');

  const page = (it) => {
    const url = SITE + '/viral' + (it ? '/' + it.slug : '');
    const title = it ? `${it.artists} – ${it.title} (AI Blend) | Viral Hits · Ibiza` : 'Viral Hits: the AI Blends from TikTok & YouTube | Ibiza';
    const desc = it ? `${it.caption} Watch and listen free on Ibiza Viral Hits: ${kids(it)}, AI Blend.`
      : `Swipe through every viral AI Blend you've heard on TikTok and YouTube: ${names} and more. Free, no sign-up, audio and video.`;
    const img = it && it.poster ? SITE + M(it.poster) : SITE + '/card/ibiza-v8.jpg';
    const vidmeta = it && it.type === 'video' ? `<meta property="og:video" content="${SITE + M(it.media)}"><meta property="og:video:type" content="video/mp4"><meta property="og:video:width" content="720"><meta property="og:video:height" content="1280">` : '';
    const graph = [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Ibiza', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Viral Hits', item: SITE + '/viral' }].concat(it ? [{ '@type': 'ListItem', position: 3, name: it.artists + ' – ' + it.title, item: url }] : []) },
      { '@type': 'ItemList', name: 'Viral Hits · AI Blends', numberOfItems: ok.length, itemListElement: ok.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/viral/' + x.slug, name: x.artists + ' – ' + x.title + ' (AI Blend)' })) }];
    if (it) graph.push(it.type === 'video'
      ? { '@type': 'VideoObject', name: it.artists + ' – ' + it.title + ' (AI Blend)', description: it.caption, thumbnailUrl: SITE + M(it.poster), contentUrl: SITE + M(it.media), uploadDate: it.added, duration: iso(it.dur), embedUrl: url }
      : { '@type': 'MusicRecording', name: it.title + ' (AI Blend)', byArtist: [it.vocal.artist, it.beat.artist].map(n => ({ '@type': 'MusicGroup', name: n })), duration: iso(it.dur), url, audio: { '@type': 'AudioObject', contentUrl: SITE + M(it.media), encodingFormat: 'audio/mpeg' } });
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta name="theme-color" content="#0b0714">
<meta property="og:type" content="${it && it.type === 'video' ? 'video.other' : 'website'}"><meta property="og:site_name" content="Ibiza"><meta property="og:title" content="${esc(it ? it.artists + ' – ' + it.title + ' (AI Blend)' : 'Viral Hits · AI Blends from TikTok & YouTube')}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}">${vidmeta}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(it ? it.artists + ' – ' + it.title + ' (AI Blend)' : 'Viral Hits · Ibiza')}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/viral/a/viral.css?v=${asset['viral.css']}">
<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@graph': graph })}</script></head>
<body data-start="${it ? esc(it.slug) : ''}">
<header class="vh-top"><a class="vh-logo" href="/" aria-label="Ibiza home"><i></i><span>IBIZA</span></a><h1 class="vh-ttl"><b>Viral Hits</b><small>${ok.length} AI Blends</small></h1><span class="vh-sp"></span><a class="vh-open" href="/">Open the AI DJ</a></header>
<div class="vh-wrap">
<aside class="vh-side l"><h2 style="font-size:26px;line-height:1.1;margin:6px 0 10px">The blends <b style="background:linear-gradient(90deg,#ffb347,#ff4fa3);-webkit-background-clip:text;background-clip:text;color:transparent">everyone's hearing</b></h2>
<p>Every viral AI Blend from Ibiza in one place: the mashups going round TikTok, YouTube Shorts and Reels. Swipe up for the next one, tap for sound.</p>
<p>Each blend locks a verse to a beat at the same tempo, so it sounds like one record. Like one? Make your own in Blend Studio, free.</p>
<h3>Also on Ibiza</h3><p><a href="/">AI DJ</a> · <a href="/blend/">AI Blends</a> · <a href="/dj/">All DJs</a> · <a href="/artist/">Artists A–Z</a> · <a href="/youtube">YouTube</a></p></aside>
<main class="vh-feed" id="vh-feed" aria-label="Viral Hits feed">
${ok.map(card).join('\n')}
<article class="vh-card vh-end"><div class="vh-stage"><div><h2>You heard them all</h2><p>New viral blends land here first. Make your own, or let the AI DJ keep the party going.</p>
<div class="vh-act"><a class="vh-b hot" href="/#blend">${IBL}Make your own blend</a><a class="vh-b" href="/">Open the AI DJ</a><a class="vh-b" href="/viral">Back to the top</a></div></div></div></article>
</main>
<aside class="vh-side r"><h3>All viral hits</h3><ol class="vh-list">${list}</ol></aside>
</div>
<script src="/viral/a/viral.js?v=${asset['viral.js']}" defer></script></body></html>`;
  };
  fs.writeFileSync(path.join(out, 'a', 'feed.json'), JSON.stringify({ v: 1, items: ok.map(it => ({ slug: it.slug, type: it.type, artists: it.artists, title: it.title, img: it.poster ? M(it.poster) : pic(it.vocal.aid), img2: it.poster ? undefined : pic(it.beat.aid), src: M(it.media), dur: it.dur, explicit: !!it.explicit })) }));
  fs.writeFileSync(path.join(out, 'index.html'), page(null));
  for (const it of ok) fs.writeFileSync(path.join(out, it.slug + '.html'), page(it));

  // sitemap: page urls + video entries
  const sm = path.join(pub, 'sitemap.xml');
  if (fs.existsSync(sm)) {
    let s = fs.readFileSync(sm, 'utf8');
    if (!s.includes('/viral<')) {
      if (!/xmlns:video=/.test(s)) s = s.replace(/<urlset\b/, '<urlset xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"');
      const x = e => esc(e);
      const urls = [`<url><loc>${SITE}/viral</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`].concat(ok.map(it => `<url><loc>${SITE}/viral/${it.slug}</loc>` + (it.type === 'video'
        ? `<video:video><video:thumbnail_loc>${SITE + M(it.poster)}</video:thumbnail_loc><video:title>${x(it.artists + ' – ' + it.title + ' (AI Blend)')}</video:title><video:description>${x(it.caption)}</video:description><video:content_loc>${SITE + M(it.media)}</video:content_loc><video:duration>${Math.round(it.dur)}</video:duration><video:family_friendly>${it.explicit ? 'no' : 'yes'}</video:family_friendly></video:video>` : '') + '</url>'));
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
  console.log('[viral] ok', ok.length, 'items, nav in', n, 'pages, studio shelf', bs);
};
