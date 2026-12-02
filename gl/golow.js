/* Ibiza · Go Low Studio (Dec 2 2026)
   L.A.X ft. Wizkid "Go Low": the Official Remix and the Leak, each split into a vocal stem and a beat stem,
   plus real verses from other artists (Rema, Shallipopi, Omah Lay...) that were measured, time-stretched and
   key-checked offline to lock to Go Low's 112 BPM grid on a phrase line. Users can mute/solo/level stems,
   add artists, move them by whole phrases, and share a link that rebuilds the exact mix.
   Card inside Blend Studio + full page at /golow (direct links /golow/remix, /golow/leak). ?golow=0 turns it off. */
(function () {
  'use strict';
  if (window.GoLow) return;
  try { if (/[?&]golow=0\b/.test(location.search)) return; } catch (e) {}
  var BASE = '/golow/';
  var D = null, dP = null;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var kids = function () { try { return window.Selector && window.Selector.S && window.Selector.S.genre === 'kids'; } catch (e) { return false; } };
  function data() { return dP || (dP = fetch(BASE + 'golow.json?v=' + (window.__ibzGLv || 1)).then(function (r) { return r.json(); }).then(function (j) { D = j; return j; })); }

  var CSS = '' +
    '.glw{--gA:#ff3d77;--gB:#ffcf3f;--gC:#2fd3c6;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Segoe UI",Roboto,sans-serif;color:var(--text,#f4f1ff)}' +
    '.glw-card{position:relative;display:flex;gap:14px;align-items:center;padding:14px;border-radius:20px;margin:0 0 16px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(120deg,rgba(255,61,119,.22),rgba(255,207,63,.12) 50%,rgba(47,211,198,.14));overflow:hidden;cursor:pointer;text-align:left;width:100%;font:inherit;color:inherit;box-shadow:0 12px 34px rgba(0,0,0,.3)}' +
    '.glw-card::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.12) 50%,transparent 70%);transform:translateX(-100%);animation:glwShine 4.5s ease-in-out infinite}' +
    '@keyframes glwShine{60%,100%{transform:translateX(100%)}}' +
    '.glw-card img{width:74px;height:74px;border-radius:14px;object-fit:cover;flex:none;box-shadow:0 8px 20px rgba(0,0,0,.45)}' +
    '.glw-card b{display:block;font-size:17px;font-weight:800;letter-spacing:-.01em}' +
    '.glw-card small{display:block;font-size:13px;color:var(--dim,#c9c2e0);margin-top:2px;line-height:1.35}' +
    '.glw-tag{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#1b0b12;background:linear-gradient(135deg,var(--gB),var(--gA));padding:3px 8px;border-radius:999px;margin-bottom:5px}' +
    '.glw-cbtn{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.glw-cbtn span{font-size:12px;font-weight:700;padding:6px 11px;border-radius:999px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.18)}' +
    '.glw-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(8,5,16,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);overflow-y:auto;-webkit-overflow-scrolling:touch;animation:glwIn .25s ease}' +
    '@keyframes glwIn{from{opacity:0}to{opacity:1}}' +
    '.glw-box{max-width:880px;margin:0 auto;padding:18px 16px 60px}' +
    '.glw-top{display:flex;align-items:center;gap:14px;margin-bottom:14px}' +
    '.glw-top img{width:84px;height:84px;border-radius:16px;object-fit:cover;box-shadow:0 10px 26px rgba(0,0,0,.5)}' +
    '.glw-top h2{margin:0;font-size:clamp(22px,4vw,30px);font-weight:900;letter-spacing:-.02em;line-height:1.05}' +
    '.glw-top h2 em{font-style:normal;background:linear-gradient(90deg,var(--gA),var(--gB) 50%,var(--gC));-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.glw-top p{margin:4px 0 0;color:var(--dim,#c9c2e0);font-size:13.5px}' +
    '.glw-x{margin-left:auto;align-self:flex-start;flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font-size:20px;cursor:pointer}' +
    '.glw-seg{display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap}' +
    '.glw-seg button,.glw-btn{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:9px 14px;font:700 13px/1 inherit;font-family:inherit;cursor:pointer}' +
    '.glw-seg button[aria-pressed="true"]{background:linear-gradient(135deg,var(--gB),var(--gA));color:#1b0b12;border-color:transparent}' +
    '.glw-pre{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(200px,230px);gap:10px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:none;margin-bottom:6px}.glw-pre::-webkit-scrollbar{display:none}' +
    '.glw-pc{text-align:left;padding:12px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));color:#fff;font:inherit;cursor:pointer}' +
    '.glw-pc[aria-pressed="true"]{border-color:var(--gB);box-shadow:0 0 0 1px var(--gB) inset}' +
    '.glw-pc b{display:block;font-size:14px;font-weight:800}.glw-pc small{display:block;font-size:12px;color:var(--dim,#c9c2e0);margin-top:3px;line-height:1.3}' +
    '.glw-pc i{display:inline-block;font-style:normal;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#8ff0c2;margin-top:6px}' +
    '.glw-tr{display:flex;align-items:center;gap:12px;margin:10px 0}' +
    '.glw-play{flex:none;width:58px;height:58px;border-radius:50%;border:0;display:grid;place-items:center;background:linear-gradient(135deg,var(--gB),var(--gA));color:#1b0b12;box-shadow:0 10px 26px rgba(255,61,119,.45);cursor:pointer}' +
    '.glw-tl{position:relative;flex:1;height:54px;border-radius:12px;background:rgba(255,255,255,.06);overflow:hidden;cursor:pointer;touch-action:none}' +
    '.glw-sec{position:absolute;top:0;bottom:0;border-right:1px solid rgba(255,255,255,.08);font-size:9.5px;font-weight:700;letter-spacing:.04em;color:rgba(255,255,255,.55);padding:4px 5px;white-space:nowrap;overflow:hidden;text-transform:uppercase}' +
    '.glw-sec.h{background:rgba(255,207,63,.10)}' +
    '.glw-lay{position:absolute;bottom:4px;height:16px;border-radius:6px;background:linear-gradient(90deg,var(--gC),#3fb6ff);opacity:.9;font-size:10px;font-weight:800;color:#06221f;padding:1px 5px;overflow:hidden;white-space:nowrap}' +
    '.glw-ph{position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 10px #fff;left:0}' +
    '.glw-time{font-size:12px;color:var(--dim,#c9c2e0);min-width:84px;text-align:right;font-variant-numeric:tabular-nums}' +
    '.glw-st{font-size:12.5px;color:var(--dim,#c9c2e0);min-height:18px;margin:2px 0 10px}' +
    '.glw-lanes{display:flex;flex-direction:column;gap:8px}' +
    '.glw-ln{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09)}' +
    '.glw-ln b{font-size:13.5px;min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.glw-ln b small{display:block;font-weight:500;font-size:11.5px;color:var(--dim,#c9c2e0)}' +
    '.glw-ln input[type=range]{width:min(32vw,170px);accent-color:#ffcf3f}' +
    '.glw-m{border:1px solid rgba(255,255,255,.18);background:none;color:#fff;border-radius:9px;padding:6px 9px;font:800 11px/1 inherit;font-family:inherit;cursor:pointer}' +
    '.glw-m[aria-pressed="true"]{background:#ff3d77;border-color:#ff3d77}.glw-m.s[aria-pressed="true"]{background:#ffcf3f;color:#1b0b12;border-color:#ffcf3f}' +
    '.glw-h3{margin:18px 0 8px;font-size:15px;font-weight:800}.glw-h3 small{font-weight:500;color:var(--dim,#c9c2e0);font-size:12.5px}' +
    '.glw-adds{display:flex;flex-wrap:wrap;gap:8px}' +
    '.glw-add{display:flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;border-radius:999px;padding:6px 12px 6px 6px;font:700 12.5px/1.1 inherit;font-family:inherit;cursor:pointer;text-align:left}' +
    '.glw-add img{width:30px;height:30px;border-radius:50%;object-fit:cover;background:#333}' +
    '.glw-add small{display:block;font-weight:500;font-size:11px;color:var(--dim,#c9c2e0)}' +
    '.glw-add.on{background:rgba(47,211,198,.16);border-color:var(--gC)}' +
    '.glw-add.no{opacity:.45}' +
    '.glw-mv{display:flex;gap:4px}.glw-mv button{border:1px solid rgba(255,255,255,.16);background:none;color:#fff;border-radius:8px;width:30px;height:28px;cursor:pointer;font-weight:800}' +
    '.glw-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}' +
    '.glw-note{font-size:12px;color:var(--dim,#a39cbd);line-height:1.5;margin-top:16px}' +
    '@media (max-width:560px){.glw-top img{width:64px;height:64px}.glw-ln input[type=range]{width:28vw}.glw-time{min-width:70px}}' +
    '@media (prefers-reduced-motion:reduce){.glw-card::after{animation:none}}';
  function css() { if (!document.getElementById('glw-css')) document.head.insertAdjacentHTML('beforeend', '<style id="glw-css">' + CSS + '</style>'); }

  var PLAY = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  var fmt = function (t) { t = Math.max(0, t | 0); return (t / 60 | 0) + ':' + ('0' + t % 60).slice(-2); };

  /* ---------- audio engine ---------- */
  var E = { ctx: null, ver: null, els: {}, g: {}, master: null, layers: [], bufs: {}, playing: false, timer: 0, mute: { voc: 0, inst: 0 }, solo: '', lvl: { voc: 1, inst: 1 }, duck: 1, src: {} };
  function ctx() {
    if (!E.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; E.ctx = new AC();
      var comp = E.ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
      E.master = E.ctx.createGain(); E.master.gain.value = 0.95; E.master.connect(comp); comp.connect(E.ctx.destination);
      E.g.voc = E.ctx.createGain(); E.g.inst = E.ctx.createGain(); E.g.add = E.ctx.createGain();
      E.g.vocDuck = E.ctx.createGain();
      E.g.voc.connect(E.g.vocDuck); E.g.vocDuck.connect(E.master); E.g.inst.connect(E.master); E.g.add.connect(E.master);
    }
    if (E.ctx.state === 'suspended') E.ctx.resume();
    return E.ctx;
  }
  function el(url) { var a = new Audio(); a.preload = 'auto'; a.crossOrigin = 'anonymous'; a.src = url; a.setAttribute('playsinline', ''); return a; }
  function loadVer(id) {
    var V = D.versions[id]; if (!V) return;
    stop(true);
    ['voc', 'inst'].forEach(function (k) {
      var old = E.els[k]; if (old) { try { old.pause(); old.removeAttribute('src'); old.load(); } catch (e) {} }
      var a = el(BASE + V[k]); E.els[k] = a;
      try { if (E.src[k]) E.src[k].disconnect(); } catch (e) {}
      E.src[k] = ctx().createMediaElementSource(a); E.src[k].connect(E.g[k]);
    });
    E.els.inst.addEventListener('ended', function () { stop(); E.els.inst.currentTime = 0; E.els.voc.currentTime = 0; ui(); });
    E.ver = id;
  }
  function getBuf(id) {
    if (E.bufs[id]) return E.bufs[id];
    var A = D.adds.filter(function (x) { return x.id === id; })[0];
    return (E.bufs[id] = fetch(BASE + A.f).then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (res, rej) { ctx().decodeAudioData(ab, res, rej); }); }));
  }
  var V = function () { return D.versions[E.ver]; };
  var barLen = function () { return 240 / V().bpm; };
  var barT = function (b) { return V().bar1 + b * barLen(); };
  function levels() {
    var t = ctx().currentTime;
    ['voc', 'inst'].forEach(function (k) {
      var on = E.solo ? E.solo === k : !E.mute[k];
      E.g[k].gain.setTargetAtTime(on ? E.lvl[k] : 0, t, 0.02);
    });
    E.g.add.gain.setTargetAtTime(E.solo && E.solo !== 'add' ? 0 : (E.mute.add ? 0 : (E.lvl.add == null ? 1 : E.lvl.add)), t, 0.02);
  }
  /* schedule add-on layers + vocal ducking from the beat element's clock */
  function schedule() {
    var c = ctx(), now = c.currentTime, pos = E.els.inst.currentTime;
    E.layers.forEach(function (L) { if (L.node) { try { L.node.stop(); } catch (e) {} L.node = null; } });
    var dg = E.g.vocDuck.gain; dg.cancelScheduledValues(now); dg.setValueAtTime(dg.value, now); dg.linearRampToValueAtTime(1, now + 0.03);
    var bl = barLen();
    E.layers.forEach(function (L) {
      if (!L.buf) return;
      var A = L.a, st = barT(L.bar) - (A.pk || 0) * bl / 4, en = st + L.buf.duration;
      if (en <= pos) return;
      var n = c.createBufferSource(); n.buffer = L.buf;
      var g = c.createGain(); g.gain.value = A.g || 1; n.connect(g); g.connect(E.g.add);
      if (st >= pos) n.start(now + (st - pos)); else n.start(now, pos - st);
      L.node = n;
      if (E.duck) {
        var a = Math.max(now, now + (barT(L.bar) - bl / 8 - pos)), b = now + (barT(L.bar + A.bars) - pos);
        if (b > now) { dg.setValueAtTime(1, a); dg.linearRampToValueAtTime(0.06, a + bl / 8); dg.setValueAtTime(0.06, Math.max(a + bl / 8, b - bl / 8)); dg.linearRampToValueAtTime(1, b + 0.02); }
      }
    });
  }
  function play() {
    ctx(); levels();
    var p = [E.els.inst.play(), E.els.voc.play()];
    E.playing = true;
    Promise.all(p.map(function (x) { return x && x.catch ? x : Promise.resolve(); })).then(function () { E.els.voc.currentTime = E.els.inst.currentTime; schedule(); }).catch(function () { E.playing = false; ui(); });
    pauseOthers();
    clearInterval(E.timer); E.timer = setInterval(tick, 200);
  }
  function stop(silent) {
    E.playing = false; clearInterval(E.timer);
    ['inst', 'voc'].forEach(function (k) { try { E.els[k] && E.els[k].pause(); } catch (e) {} });
    E.layers.forEach(function (L) { if (L.node) { try { L.node.stop(); } catch (e) {} L.node = null; } });
    if (!silent) ui();
  }
  function seek(t) {
    t = Math.max(0, Math.min(t, V().dur - 0.5));
    E.els.inst.currentTime = t; E.els.voc.currentTime = t;
    if (E.playing) setTimeout(schedule, 60);
    ui();
  }
  function tick() {
    var a = E.els.inst, b = E.els.voc;
    if (E.playing && a && b && !a.paused && Math.abs(a.currentTime - b.currentTime) > 0.04) { b.currentTime = a.currentTime + 0.01; }
    ui(true);
  }
  function pauseOthers() {
    try { [].forEach.call(document.querySelectorAll('audio,video'), function (m) { if (m !== E.els.inst && m !== E.els.voc && !m.paused) m.pause(); }); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('ibz:exclusive', { detail: { by: 'golow' } })); } catch (e) {}
    try { window.BlendStudio && window.BlendStudio.stop && window.BlendStudio.stop(); } catch (e) {}
  }
  function addLayer(id, bar) {
    var A = D.adds.filter(function (x) { return x.id === id; })[0]; if (!A) return;
    var cur = E.layers.filter(function (L) { return L.a.id === id; })[0];
    if (cur) { E.layers.splice(E.layers.indexOf(cur), 1); if (cur.node) try { cur.node.stop(); } catch (e) {} if (E.playing) schedule(); ui(); return; }
    var slots = (A.slots && A.slots[E.ver]) || [];
    if (bar == null) bar = slots[0] != null ? slots[0] : 16;
    var L = { a: A, bar: bar, buf: null }; E.layers.push(L);
    status('Loading ' + A.a + '…');
    getBuf(id).then(function (b) { L.buf = b; status(A.a + ' locked in on bar ' + (L.bar + 1) + ' · ' + A.why); if (E.playing) schedule(); ui(); }).catch(function () { status('Could not load ' + A.a + '. Try again.'); });
    ui();
  }
  function moveLayer(L, dir) {
    var slots = (L.a.slots && L.a.slots[E.ver]) || [], i = slots.indexOf(L.bar);
    if (slots.length && i >= 0 && slots[i + dir] != null) L.bar = slots[i + dir];
    else L.bar = Math.max(0, L.bar + dir * 8);
    status(L.a.a + ' moved to bar ' + (L.bar + 1));
    if (E.playing) schedule(); ui();
  }
  function applyPreset(P, autoplay) {
    stop(true);
    if (P.ver !== E.ver) loadVer(P.ver);
    E.layers = []; E.preset = P.id;
    (P.layers || []).forEach(function (l) { addLayer(l.id, l.bar); });
    var start = P.from != null ? barT(P.from) : 0;
    var go = function () { seek(start); if (autoplay) play(); };
    if (E.els.inst.readyState >= 1) go(); else E.els.inst.addEventListener('loadedmetadata', go, { once: true });
    ui();
  }
  function shareUrl() {
    var u = location.origin + '/golow/' + E.ver;
    var l = E.layers.map(function (L) { return L.a.id + '.' + L.bar; }).join(',');
    return u + (l ? '?l=' + encodeURIComponent(l) : '') ;
  }

  /* ---------- UI ---------- */
  var R = null, stEl = null;
  function status(t) { if (stEl) stEl.textContent = t || ''; }
  function studioHTML() {
    var vs = Object.keys(D.versions);
    return '<div class="glw-top"><img alt="" src="' + BASE + D.cover + '"><div><h2><em>Go Low</em> Studio</h2><p>L.A.X ft. Wizkid · both versions split into stems · add real verses from other artists, locked on beat</p></div>' +
      '<button class="glw-x" type="button" aria-label="Close" data-a="close">×</button></div>' +
      '<div class="glw-seg" role="tablist">' + vs.map(function (k) { return '<button type="button" data-ver="' + k + '">' + esc(D.versions[k].label) + '</button>'; }).join('') + '</div>' +
      '<div class="glw-pre">' + D.presets.map(function (p) { return '<button type="button" class="glw-pc" data-pre="' + p.id + '"><b>' + esc(p.t) + '</b><small>' + esc(p.d) + '</small><i>' + esc(p.tag || '') + '</i></button>'; }).join('') + '</div>' +
      '<div class="glw-tr"><button type="button" class="glw-play" data-a="play" aria-label="Play">' + PLAY + '</button><div class="glw-tl" data-a="tl"></div><span class="glw-time"></span></div>' +
      '<div class="glw-st" aria-live="polite"></div>' +
      '<div class="glw-lanes"></div>' +
      '<div class="glw-h3">Add an artist <small>· each verse was measured and locked to 112 BPM, in key, on a phrase line</small></div>' +
      '<div class="glw-adds"></div>' +
      '<div class="glw-row"><button type="button" class="glw-btn" data-a="duck" aria-pressed="true">Original vocal steps back for guests: on</button><button type="button" class="glw-btn" data-a="share">Copy link to this mix</button><a class="glw-btn" href="/golow/' + '" data-a="page" style="text-decoration:none">Open full page</a></div>' +
      '<p class="glw-note">' + esc(D.note || '') + '</p>';
  }
  function lane(k, name, sub) {
    var on = E.solo ? E.solo === k : !E.mute[k];
    return '<div class="glw-ln"><b>' + esc(name) + '<small>' + esc(sub) + '</small></b>' +
      '<button type="button" class="glw-m" data-mute="' + k + '" aria-pressed="' + (!!E.mute[k]) + '">M</button>' +
      '<button type="button" class="glw-m s" data-solo="' + k + '" aria-pressed="' + (E.solo === k) + '">S</button>' +
      '<input type="range" min="0" max="1.4" step="0.01" value="' + (E.lvl[k] == null ? 1 : E.lvl[k]) + '" data-lvl="' + k + '" aria-label="' + esc(name) + ' level"' + (on ? '' : ' style="opacity:.5"') + '></div>';
  }
  function ui(light) {
    if (!R || !D || !E.ver) return;
    var v = V(), t = E.els.inst ? E.els.inst.currentTime : 0;
    var ph = R.querySelector('.glw-ph'); if (ph) ph.style.left = (100 * t / v.dur) + '%';
    var tm = R.querySelector('.glw-time'); if (tm) tm.textContent = fmt(t) + ' / ' + fmt(v.dur);
    var pb = R.querySelector('.glw-play'); if (pb) { pb.innerHTML = E.playing ? PAUSE : PLAY; pb.setAttribute('aria-label', E.playing ? 'Pause' : 'Play'); }
    if (light) return;
    [].forEach.call(R.querySelectorAll('[data-ver]'), function (b) { b.setAttribute('aria-pressed', b.dataset.ver === E.ver); });
    [].forEach.call(R.querySelectorAll('[data-pre]'), function (b) { b.setAttribute('aria-pressed', b.dataset.pre === E.preset); });
    var tl = R.querySelector('.glw-tl');
    tl.innerHTML = v.sec.map(function (s, i) { var e = (v.sec[i + 1] ? barT(v.sec[i + 1].b) : v.dur), st = i ? barT(s.b) : 0; return '<div class="glw-sec' + (s.h ? ' h' : '') + '" style="left:' + (100 * st / v.dur) + '%;width:' + (100 * (e - st) / v.dur) + '%">' + esc(s.n) + '</div>'; }).join('') +
      E.layers.map(function (L) { var st = barT(L.bar), w = barLen() * L.a.bars; return '<div class="glw-lay" style="left:' + (100 * st / v.dur) + '%;width:' + (100 * w / v.dur) + '%">' + esc(L.a.a) + '</div>'; }).join('') +
      '<div class="glw-ph" style="left:' + (100 * t / v.dur) + '%"></div>';
    var ln = R.querySelector('.glw-lanes');
    ln.innerHTML = lane('inst', 'Beat', 'Go Low instrumental · ' + v.bpm.toFixed(0) + ' BPM · ' + v.key) + lane('voc', 'L.A.X + Wizkid vocal', v.label + ' acapella') +
      (E.layers.length ? lane('add', 'Guest verses', E.layers.map(function (L) { return L.a.a; }).join(', ')) : '') +
      E.layers.map(function (L) { return '<div class="glw-ln"><b>' + esc(L.a.a + ' · ' + L.a.t) + '<small>Bar ' + (L.bar + 1) + ' · ' + L.a.bars + ' bars · ' + esc(L.a.fit) + (L.buf ? '' : ' · loading…') + '</small></b><div class="glw-mv"><button type="button" data-mv="-1" data-l="' + L.a.id + '" aria-label="Earlier phrase">◀</button><button type="button" data-mv="1" data-l="' + L.a.id + '" aria-label="Later phrase">▶</button><button type="button" data-l="' + L.a.id + '" data-rm="1" aria-label="Remove">×</button></div></div>'; }).join('');
    var ad = R.querySelector('.glw-adds');
    ad.innerHTML = D.adds.map(function (A) { var on = E.layers.some(function (L) { return L.a.id === A.id; }), ok = A.slots && A.slots[E.ver] && A.slots[E.ver].length;
      return '<button type="button" class="glw-add' + (on ? ' on' : '') + (ok ? '' : ' no') + '" data-add="' + A.id + '" aria-pressed="' + on + '">' + (A.img ? '<img alt="" src="' + esc(A.img) + '">' : '') + '<span>' + esc(A.a) + '<small>' + esc(A.t) + ' · ' + esc(A.fit) + '</small></span></button>'; }).join('');
    var dk = R.querySelector('[data-a="duck"]'); if (dk) { dk.setAttribute('aria-pressed', !!E.duck); dk.textContent = 'Original vocal steps back for guests: ' + (E.duck ? 'on' : 'off'); }
    var pg = R.querySelector('[data-a="page"]'); if (pg) { pg.href = shareUrl().replace(location.origin, ''); pg.style.display = /^\/golow/.test(location.pathname) ? 'none' : ''; }
  }
  function bind(root, onClose) {
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button,a,[data-a="tl"]'); if (!t || !root.contains(t)) return;
      var a = t.dataset.a;
      if (a === 'close') { stop(); onClose && onClose(); return; }
      if (a === 'play') { if (E.playing) stop(); else play(); ui(); return; }
      if (a === 'tl') { var r = t.getBoundingClientRect(); seek(V().dur * (e.clientX - r.left) / r.width); return; }
      if (a === 'duck') { E.duck = !E.duck; if (E.playing) schedule(); ui(); return; }
      if (a === 'share') { var u = shareUrl(); try { if (navigator.share) navigator.share({ title: 'Go Low · my mix on Ibiza', url: u }).catch(function () {}); else navigator.clipboard.writeText(u); status('Link copied: ' + u); } catch (er) { status(u); } return; }
      if (t.dataset.ver) { var was = E.playing; E.preset = null; var keep = E.layers.map(function (L) { return L.a.id; }); stop(true); loadVer(t.dataset.ver); E.layers = []; keep.forEach(function (id) { addLayer(id); }); E.els.inst.addEventListener('loadedmetadata', function () { if (was) play(); }, { once: true }); ui(); return; }
      if (t.dataset.pre) { var P = D.presets.filter(function (p) { return p.id === t.dataset.pre; })[0]; if (P) { applyPreset(P, true); status(P.d); } return; }
      if (t.dataset.add) { addLayer(t.dataset.add); return; }
      if (t.dataset.mute) { var k = t.dataset.mute; E.mute[k] = !E.mute[k]; levels(); ui(); return; }
      if (t.dataset.solo) { var s = t.dataset.solo; E.solo = E.solo === s ? '' : s; levels(); ui(); return; }
      if (t.dataset.l) { var L = E.layers.filter(function (x) { return x.a.id === t.dataset.l; })[0]; if (!L) return; if (t.dataset.rm) addLayer(L.a.id); else moveLayer(L, +t.dataset.mv); }
    });
    root.addEventListener('input', function (e) { var k = e.target.dataset && e.target.dataset.lvl; if (k) { E.lvl[k] = +e.target.value; levels(); } });
  }
  function render(host, opts, onClose) {
    css(); host.classList.add('glw');
    host.innerHTML = '<div class="glw-box"><p style="opacity:.7">Loading Go Low…</p></div>';
    return data().then(function () {
      var box = host.querySelector('.glw-box'); box.innerHTML = studioHTML(); R = box; stEl = box.querySelector('.glw-st');
      if (opts.page) { var x = box.querySelector('.glw-x'); x && x.remove(); }
      bind(box, onClose);
      var ver = D.versions[opts.ver] ? opts.ver : D.def;
      if (opts.layers && opts.layers.length) {
        loadVer(ver); E.preset = null; E.layers = []; opts.layers.forEach(function (l) { addLayer(l.id, l.bar); });
      } else {
        var P = D.presets.filter(function (p) { return p.id === opts.preset; })[0] || D.presets.filter(function (p) { return p.ver === ver && !(p.layers || []).length; })[0];
        if (P) applyPreset(P, !!opts.autoplay); else loadVer(ver);
      }
      if (opts.autoplay && opts.layers) { var go = function () { play(); ui(); }; if (E.els.inst.readyState >= 1) go(); else E.els.inst.addEventListener('loadedmetadata', go, { once: true }); }
      ui();
      if (!E._ui) { E._ui = 1; setInterval(function () { if (E.playing) ui(true); }, 250); }
    });
  }
  function open(opts) {
    opts = opts || {};
    css();
    var ov = document.getElementById('glw-ov');
    if (!ov) { ov = document.createElement('div'); ov.id = 'glw-ov'; ov.className = 'glw glw-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Go Low Studio'); document.body.appendChild(ov); }
    ov.hidden = false; document.documentElement.style.overflow = 'hidden';
    var close = function () { ov.hidden = true; document.documentElement.style.overflow = ''; };
    ov.onclick = function (e) { if (e.target === ov) { stop(); close(); } };
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
    return render(ov, opts, close);
  }
  function parse(q) {
    var o = {}; var m = /[?&]l=([^&]+)/.exec(q || ''); if (m) o.layers = decodeURIComponent(m[1]).split(',').map(function (s) { var p = s.split('.'); return { id: p[0], bar: p[1] != null ? +p[1] : null }; }).filter(function (x) { return x.id; });
    var p = /[?&]p=([\w-]+)/.exec(q || ''); if (p) o.preset = p[1];
    return o;
  }

  /* card at the top of Blend Studio */
  function cardHTML() {
    return '<button type="button" class="glw-card" aria-label="Open Go Low Studio"><img alt="" src="' + BASE + 'cover.jpg"><span><span class="glw-tag">New · Remix + Leak</span><b>L.A.X ft. Wizkid · Go Low</b><small>Both versions split into stems. Add Rema, Shallipopi and more, locked on beat.</small>' +
      '<span class="glw-cbtn"><span data-go="remix">▶ Official Remix</span><span data-go="leak">▶ Leak</span><span data-go="golow-rema">+ Rema verse</span></span></span></button>';
  }
  function mountStudio() {
    if (kids()) { var o = document.querySelector('#bstudio .glw-card'); if (o) o.remove(); return; }
    var bs = document.getElementById('bstudio'); if (!bs || bs.hidden) return;
    var host = bs.querySelector('.bs-magic'); if (!host || host.querySelector('.glw-card')) return;
    css();
    var d = document.createElement('div'); d.className = 'glw'; d.innerHTML = cardHTML();
    host.insertBefore(d, host.firstChild);
    d.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); var v = g ? g.dataset.go : 'remix';
      if (v === 'golow-rema') open({ preset: 'golow-rema', autoplay: 1 }); else open({ ver: v, autoplay: 1 });
    });
  }
  function mountDeck() {
    if (kids()) { var o = document.getElementById('golow-deck'); if (o) o.remove(); return; }
    if (document.getElementById('golow-deck')) return;
    var pl = document.querySelector('section[data-view="player"]'); if (!pl) return;
    css();
    var d = document.createElement('div'); d.id = 'golow-deck'; d.className = 'glw'; d.style.cssText = 'max-width:1180px;margin:22px auto 0;padding:0 16px'; d.innerHTML = cardHTML();
    var ref = document.getElementById('aiblends-deck');
    if (ref && ref.parentNode === pl) pl.insertBefore(d, ref); else pl.appendChild(d);
    d.addEventListener('click', function (e) { var g = e.target.closest('[data-go]'); var v = g ? g.dataset.go : 'remix'; if (v === 'golow-rema') open({ preset: 'golow-rema', autoplay: 1 }); else open({ ver: v, autoplay: 1 }); });
  }
  function boot() {
    if (/^\/golow(\/|$)/.test(location.pathname)) {
      var host = document.getElementById('golow-app'); if (!host) return;
      var seg = location.pathname.split('/')[2] || '';
      var o = parse(location.search); o.page = 1; o.ver = seg || 'remix';
      render(host, o);
      return;
    }
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { mountStudio(); mountDeck(); }, 80); }).observe(document.body, { childList: true, subtree: true });
    var m = /[?&]golow=([\w-]+)/.exec(location.search);
    if (m && m[1] !== '0' && !kids()) { var o2 = parse(location.search); if (m[1] === 'leak' || m[1] === 'remix') o2.ver = m[1]; else o2.preset = m[1]; setTimeout(function () { open(o2); }, 400); }
  }
  window.GoLow = { open: open, E: E, data: data };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
