// Blend pages (Dec 2 2026): one SEO landing page per ready-made AI blend + /blend/ hub, per-blend share cards,
// sitemap entries, home footer link, and /blendlink.js so ibizadj.app/?blend=<slug> opens the app on that blend.
// Runs AFTER seo-build.js (it appends to the sitemap seo-build writes). Never fails the build.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = process.env.IBZ_ROOT || process.cwd();
const P = (p) => path.join(ROOT, 'public', p);
const SITE = 'https://ibizadj.app';
const CARD_REPO = 'https://raw.githubusercontent.com/2badagoldman/ibiza-/45538944e34bb184d890e7e024a630067a76cfad/blend/';
const CARD_SHA = {"2-30-x-ojapiano":"ecdfae463dca","2-30-x-oleku":"685b90672996","amapiano-x-mnike":"3b85d280264f","amapiano-x-yahyuppiyah":"9cd19897a67b","bounce-x-finesse":"cbd0778705ae","buga-x-mnike":"e600877c8e43","come-closer-x-talibans":"9215d3dd3abf","dumebi-x-abo-mvelo":"b6844bdc3a13","dumebi-x-adiwele":"d51d4f78edd1","dumebi-x-asibe-happy":"bc00b8a58467","dumebi-x-bopha":"6fe6a1e52bb0","dumebi-x-ojapiano":"1791172f3639","dumebi-x-tshwala-bam":"e6e55e581a61","elumelu-x-show-you-the-money":"bbb74d595f19","finesse-x-stay-so":"0402928f87ab","fun-x-jerusalema":"ba0496aea8af","gidigba-x-laho":"4797cdec417b","higher-x-asibe-happy":"48f51728acc2","holy-ghost-x-mnike":"adc3ea153737","joha-x-jerusalema":"8c4d4a260f74","ku-lo-sa-x-controlla":"c306c24d952c","nobody-x-certified-loner":"955e96ab67b5","ogaranya-x-only-me":"347f9ce00150","ogaranya-x-unavailable":"229ad85d7019","oleku-x-with-you":"20f03ecf9a88","organise-x-tshwala-bam":"ea4f5f27f20d","otilo-izz-gone-x-party-no-dey-stop":"e8800128398c","palazzo-x-1er-gaou":"1735c7f44b5e","piece-of-my-heart-x-blessed":"4ebc0adb3326","sharpally-x-party-no-dey-stop":"39df8cdc013d","stamina-x-2-30":"933f2dd5b004","stand-strong-x-emiliana":"53fe39dbb7c5","terminator-x-rhythm-blues":"84595a64c876","terminator-x-tanzania":"c786c71ce621","the-kick-x-ngozi":"09042f408e6c","the-kick-x-oleku":"7d043b526bfb","unavailable-x-asibe-happy":"106b50431cfa","wandes-bop-x-laho-ii":"79e9fde315e3","wandes-bop-x-ngozi":"9a198b734f75","with-you-x-oleku":"4a96a419c9ee"};
const log = (...a) => console.log('[blendpages]', ...a);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugB = (b) => (b.vn + '-x-' + b.bn).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const slugA = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/\$/g, 's').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const wr = (p, s) => { fs.mkdirSync(path.dirname(P(p)), { recursive: true }); fs.writeFileSync(P(p), s); };
const DZ = 'https://cdn-images.dzcdn.net/images/cover/';
const cov = (m, n) => DZ + m + '/' + (n || 500) + 'x' + (n || 500) + '-000000-80-0-0.jpg';
const prox = (u) => '/api/img?u=' + encodeURIComponent(u);

module.exports = (async () => {
  let B;
  try {
    const s = fs.readFileSync(P('aiblends.js'), 'utf8');
    const m = s.match(/var BLENDS = (\[[\s\S]*?\]);\n/);
    B = JSON.parse(m[1]);
  } catch (e) { log('SKIPPED: could not read blends', e.message); return; }
  B = B.filter((b) => b && b.vn && b.bn && b.vc && b.bc);
  B.forEach((b, i) => { b.slug = slugB(b); b.i = i; });

  // share cards: pinned commit + sha1 check, else the site card
  const cards = {};
  await Promise.all(B.map(async (b) => {
    try {
      const want = CARD_SHA[b.slug]; if (!want) return;
      const r = await fetch(CARD_REPO + b.slug + '.jpg'); if (!r.ok) return;
      const buf = Buffer.from(await r.arrayBuffer());
      if (crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12) !== want) return;
      wr('blend/card/' + b.slug + '.jpg', buf); cards[b.slug] = 1;
    } catch (e) {}
  }));
  log('cards', Object.keys(cards).length + '/' + B.length);

  let cssv = '1';
  try { cssv = crypto.createHash('sha1').update(fs.readFileSync(P('seo.css'))).digest('hex').slice(0, 8); } catch (e) {}
  const hasArtist = (n) => fs.existsSync(P('artist/' + slugA(n) + '.html'));
  const people = (s) => String(s).split(/\s*(?:&|,| and | ft\.? | feat\.? )\s*/i).filter(Boolean);
  const artistLinks = (s) => people(s).map((n) => hasArtist(n) ? `<a href="/artist/${slugA(n)}">${esc(n)}</a>` : esc(n)).join(' &amp; ');
  const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  const img = (m, n, cls, alt) => `<img class="${cls}" src="${cov(m, n)}" alt="${esc(alt)}" width="${n}" height="${n}" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${prox(cov(m, n))}'}">`;
  const CSS = `<style>.bl-hero{display:grid;gap:28px;align-items:center;padding:20px 0 6px}@media(min-width:760px){.bl-hero{grid-template-columns:1.25fr 1fr}}
.bl-art{position:relative;display:block;width:min(100%,380px);aspect-ratio:1.15;justify-self:center}
.bl-art img{position:absolute;width:68%;aspect-ratio:1;height:auto;object-fit:cover;border-radius:24px;background:#1a1426;box-shadow:0 26px 60px -24px rgba(0,0,0,.9)}
.bl-art .a{left:0;top:0;transform:rotate(-5deg)}.bl-art .b{right:0;bottom:0;transform:rotate(4deg)}
.bl-x{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:900 34px/1 system-ui;color:#0b0912;border:4px solid #fff;z-index:2}
.bl-tag{display:inline-block;padding:6px 14px;border-radius:16px;font-weight:900;font-size:13px;letter-spacing:.06em;color:#0b0912}
.bl-facts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}.bl-facts span{padding:7px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-size:13px;font-weight:700}
.bl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.bl-grid a{display:block;text-decoration:none;border-radius:18px;background:var(--card);border:1px solid var(--line);padding:10px;transition:transform .15s}.bl-grid a:hover{transform:translateY(-2px)}
.bl-grid .p{position:relative;aspect-ratio:1.2}.bl-grid .p img{position:absolute;width:70%;aspect-ratio:1;height:auto;object-fit:cover;border-radius:12px;background:#1a1426}.bl-grid .p img+img{right:0;bottom:0}
.bl-grid b{display:block;font-size:15px;margin-top:8px;line-height:1.2}.bl-grid span{display:block;color:var(--mute);font-size:13px;margin-top:2px}</style>`;
  const shareRow = (url, text) => { const u = encodeURIComponent(url), t = encodeURIComponent(text);
    return `<div class="share"><button type="button" data-share>Share</button><a href="https://x.com/intent/post?text=${t}&url=${u}" target="_blank" rel="noopener">Post on X</a><a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a href="sms:?&body=${t}%20${u}">Text it</a></div>`; };
  const SHARE_JS = `document.addEventListener('click',function(e){var b=e.target.closest('[data-share]');if(!b)return;e.preventDefault();var u=location.href.split('#')[0].split('?')[0],t=document.title;if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){b.textContent='Link copied';setTimeout(function(){b.textContent='Share'},2000)});}});`;
  const jsonld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
  const page = ({ p, title, desc, card, alt, body, ld }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE + p}">
<meta name="theme-color" content="#0b0912"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="music.song"><meta property="og:site_name" content="Ibiza"><meta property="og:url" content="${SITE + p}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${card}"><meta property="og:image:secure_url" content="${card}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${card}">
<link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/seo.css?v=${cssv}">${CSS}${ld.map(jsonld).join('')}</head><body><div class="w">
<header class="top"><a class="logo" href="/"><img src="/apple-touch-icon.png" alt="" width="34" height="34">IBIZA</a><nav><a href="/blend/">Blends</a><a href="/dj/">DJs</a><a href="/artist/">Artists</a><a href="/">Open app</a></nav></header>
${body}
<footer><a href="/">Ibiza · Your free AI DJ</a><a href="/blend/">AI Blends</a><a href="/dj/">All DJs</a><a href="/artist/">Artists A–Z</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a><br>Each blend is rebuilt live in your browser from licensed Deezer previews. Nothing is uploaded or hosted.</footer>
</div><script>${SHARE_JS}</script></body></html>`;
  const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
  const tile = (b) => `<a href="/blend/${b.slug}"><div class="p">${img(b.vc, 250, '', b.vn)}${img(b.bc, 250, '', b.bn)}</div><b>${esc(b.t)}</b><span>${esc(b.va)} × ${esc(b.ba)}</span></a>`;
  const pills = (b) => (b.p || []).map((x) => x && x.t).filter(Boolean).map((t) => t.replace(/^DJames pairing$/, 'Proven DJ pairing'));

  let n = 0;
  for (const b of B) {
    try {
      const p = '/blend/' + b.slug;
      const t = `${b.vn} x ${b.bn}`;
      const title = `${t} Mashup (${b.va} × ${b.ba}) · Free AI Blend | Ibiza`;
      const desc = `Play the ${b.vn} × ${b.bn} blend free: ${b.va}'s "${b.vn}" vocal mixed over ${b.ba}'s "${b.bn}" beat, tempo-locked and phrase-matched like a pro DJ mashup. One tap, no download.`;
      const card = cards[b.slug] ? SITE + '/blend/card/' + b.slug + '.jpg' : SITE + '/card/ibiza-v8.jpg';
      const go = '/?blend=' + b.slug;
      const more = B.filter((x) => x !== b).sort((x, y) => (y.f === b.f) - (x.f === b.f) || (y.g === "Dan's pick") - (x.g === "Dan's pick")).slice(0, 12);
      const tempo = b.vt && b.bt ? `${b.vt} → ${b.bt} BPM` : '';
      const facts = [b.f, b.g === "Dan's pick" ? "Ibiza's pick" : null, tempo].concat(pills(b).filter((x) => !/^Tempo/.test(x))).filter(Boolean);
      const body = `<p class="crumbs"><a href="/">Ibiza</a> › <a href="/blend/">AI Blends</a> › ${esc(t)}</p>
<div class="bl-hero"><div><span class="bl-tag" style="background:${esc(b.c || '#ffcf3f')}">AI BLEND</span>
<h1>${esc(b.vn)} <em>×</em> ${esc(b.bn)}</h1>
<p class="lead">${esc(b.d)}, time-stretched onto the groove, dropped in on the phrase and mixed so the vocal sits on top. Tap play and it starts right away.</p>
<div class="bl-facts">${facts.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
<a class="play" href="${go}">${playIcon}Play this blend</a><span class="free">Free · no download · works on iPhone, Android and computer</span>
${shareRow(SITE + p, `${b.vn} × ${b.bn} blend 🔥 ${b.va} on ${b.ba}'s beat. Play it free on Ibiza`)}</div>
<a class="bl-art" href="${go}" aria-label="Play ${esc(t)}">${img(b.vc, 500, 'a', b.vn + ' by ' + b.va)}${img(b.bc, 500, 'b', b.bn + ' by ' + b.ba)}<span class="bl-x" style="background:${esc(b.c || '#ffcf3f')}">×</span></a></div>
<section><h2>What's in the mix</h2><ol class="songs"><li><div><b>Vocal: ${esc(b.vn)}</b><br><span>${artistLinks(b.va)}</span></div></li><li><div><b>Beat: ${esc(b.bn)}</b><br><span>${artistLinks(b.ba)}</span></div></li></ol></section>
<section><h2>More blends like this</h2><div class="bl-grid">${more.map(tile).join('')}</div><p style="margin-top:16px"><a href="/blend/">See all ${B.length} AI blends</a></p></section>
<section><h2>Questions</h2><details><summary>Is this ${esc(t)} blend free?</summary><p>Yes. Ibiza is a free AI DJ in your browser. Tap play and the blend starts. Nothing to download.</p></details><details><summary>How is the blend made?</summary><p>Ibiza takes the vocal from ${esc(b.vn)} and the instrumental from ${esc(b.bn)}, locks both to one tempo, starts the vocal on a phrase line and balances the levels, the way a mashup producer would.</p></details><details><summary>Can I make my own blends?</summary><p>Yes. Open Blend Studio in the app, pick any two songs, and Ibiza mixes them for you.</p></details></section>`;
      const ld = [crumbs([['Ibiza', '/'], ['AI Blends', '/blend/'], [t, p]]),
        { '@context': 'https://schema.org', '@type': 'MusicRecording', name: `${b.vn} × ${b.bn} (Ibiza AI Blend)`, url: SITE + p, image: card, genre: b.f,
          byArtist: people(b.va).concat(people(b.ba)).map((n) => ({ '@type': 'MusicGroup', name: n })),
          isBasedOn: [{ '@type': 'MusicRecording', name: b.vn, byArtist: { '@type': 'MusicGroup', name: b.va } }, { '@type': 'MusicRecording', name: b.bn, byArtist: { '@type': 'MusicGroup', name: b.ba } }],
          potentialAction: { '@type': 'ListenAction', target: SITE + go } }];
      wr('blend/' + b.slug + '.html', page({ p, title, desc, card, alt: `${t} blend on Ibiza`, body, ld }));
      n++;
    } catch (e) { log('page failed', b.slug, e.message); }
  }
  // hub
  try {
    const cats = [...new Set(B.map((b) => b.f))];
    const body = `<p class="crumbs"><a href="/">Ibiza</a> › AI Blends</p><h1>AI <em>Blends</em></h1>
<p class="lead">${B.length} ready-made mashups of Afrobeats, Amapiano and Dancehall hits. Each one is tempo-locked and phrase-matched like a pro DJ blend. Tap any blend and it plays free.</p>
${cats.map((c) => `<section><h2>${esc(c)}</h2><div class="bl-grid">${B.filter((b) => b.f === c).map(tile).join('')}</div></section>`).join('')}`;
    const ld = [crumbs([['Ibiza', '/'], ['AI Blends', '/blend/']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Ibiza AI Blends', itemListElement: B.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + '/blend/' + b.slug, name: b.t })) }];
    wr('blend/index.html', page({ p: '/blend/', title: `AI Blends: ${B.length} Afrobeats & Amapiano Mashups, Free | Ibiza`, desc: `Free Afrobeats, Amapiano and Dancehall mashups: FUN × Jerusalema, Elumelu × Show You the Money and ${B.length - 2} more, tempo-locked by Ibiza's AI DJ. Tap and play.`, card: cards[B[0].slug] ? SITE + '/blend/card/' + B[0].slug + '.jpg' : SITE + '/card/ibiza-v8.jpg', alt: 'Ibiza AI Blends', body, ld }));
  } catch (e) { log('hub failed', e.message); }
  // sitemap
  try {
    let sm = fs.readFileSync(P('sitemap.xml'), 'utf8');
    if (sm.indexOf('/blend/') < 0) {
      const day = new Date().toISOString().slice(0, 10);
      const add = ['/blend/'].concat(B.map((b) => '/blend/' + b.slug)).map((u, i) => `  <url><loc>${SITE}${u}</loc><lastmod>${day}</lastmod><priority>${i ? '0.7' : '0.8'}</priority></url>`).join('\n');
      sm = sm.replace('</urlset>', add + '\n</urlset>'); fs.writeFileSync(P('sitemap.xml'), sm);
    }
  } catch (e) { log('sitemap failed', e.message); }
  // home: footer link + deep-link script
  try {
    let h = fs.readFileSync(P('index.html'), 'utf8');
    if (h.indexOf('href="/blend/"') < 0) h = h.replace('<a href="/artist/">Artists A–Z</a>', '<a href="/artist/">Artists A–Z</a> · <a href="/blend/">AI Blends</a>');
    if (h.indexOf('/blendlink.js') < 0) h = h.replace('</body>', '<script src="/blendlink.js?v=1" defer></script></body>');
    fs.writeFileSync(P('index.html'), h);
  } catch (e) { log('home failed', e.message); }
  try { if (global.__IBZ_BLENDLINK) fs.writeFileSync(P('blendlink.js'), global.__IBZ_BLENDLINK); else log('blendlink missing'); } catch (e) { log('blendlink write failed', e.message); }
  log('pages', n, 'hub + sitemap +', B.length + 1);
})().catch((e) => log('SKIPPED', e.message));
