/* Ibiza · Go Low Studio (Dec 2 2026)
   L.A.X ft. Wizkid "Go Low": the Official Remix and the Leak, each split into a vocal stem and a beat stem,
   plus real verses from other artists (Rema, Davido, Asake) that were measured, time-stretched and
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
  function data() { return dP || (dP = fetch(BASE + 'golow.json?v=' + (window.__ibzGLv || 2)).then(function (r) { return r.json(); }).then(function (j) { D = j; return j; })); }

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

  /* ---------- v2 engine: sample-accurate arrangement (Dec 2 2026) ----------
     The song is decoded into buffers and played as a list of segments. A guest verse can
     (a) get its OWN SPACE: the song stops on a phrase line, the Go Low verse beat plays on its own
         for exactly as many bars as the guest part, the guest raps on it, then the song carries on; or
     (b) go OVER the song: the beat keeps playing and the original vocal steps back.
     Users pick any start/end bar of the guest part, any slot, and either mode. */
  var E = { ctx: null, ver: null, buf: {}, gbuf: {}, g: {}, master: null, ins: [], playing: false, p0: 0, c0: 0, pos: 0, nodes: [], mute: {}, solo: '', lvl: { voc: 1, inst: 1, add: 1 }, prev: null, edit: null, loading: 0 };
  var CSS2 = '' +
    '.glw-tl{height:64px}' +
    '.glw-sp{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(135deg,rgba(47,211,198,.28) 0 6px,rgba(47,211,198,.16) 6px 12px);border-left:2px solid var(--gC);border-right:2px solid var(--gC);font-size:10px;font-weight:800;color:#bff7ef;padding:4px 5px;white-space:nowrap;overflow:hidden}' +
    '.glw-sp small{display:block;font-weight:600;opacity:.8;font-size:9px}' +
    '.glw-slot{position:absolute;top:-1px;width:22px;height:22px;margin-left:-11px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.75);background:rgba(10,6,20,.85);color:#fff;font:800 14px/18px inherit;font-family:inherit;text-align:center;cursor:pointer;padding:0;z-index:3}' +
    '.glw-slot:hover,.glw-slot.on{border-style:solid;border-color:var(--gC);color:var(--gC);box-shadow:0 0 0 3px rgba(47,211,198,.25)}' +
    '.glw-tlw{position:relative;flex:1;padding-top:12px}' +
    '.glw-ed{margin:10px 0 4px;padding:14px;border-radius:16px;border:1px solid rgba(47,211,198,.45);background:linear-gradient(160deg,rgba(47,211,198,.12),rgba(255,255,255,.03))}' +
    '.glw-ed h4{margin:0 0 2px;font-size:15px;font-weight:800}.glw-ed p{margin:0 0 10px;font-size:12.5px;color:var(--dim,#c9c2e0)}' +
    '.glw-bars{display:flex;gap:3px;height:52px;align-items:flex-end;margin:6px 0 4px;touch-action:none;cursor:pointer;user-select:none}' +
    '.glw-bar{flex:1;position:relative;border-radius:4px 4px 2px 2px;background:rgba(255,255,255,.14);min-height:6px}' +
    '.glw-bar.in{background:linear-gradient(180deg,var(--gC),#3fb6ff)}' +
    '.glw-bar i{position:absolute;left:0;right:0;bottom:-15px;font-style:normal;font-size:9px;text-align:center;color:var(--dim,#a39cbd)}' +
    '.glw-rng{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;margin-top:20px;font-size:12.5px}' +
    '.glw-rng input{width:100%;accent-color:#2fd3c6}' +
    '.glw-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center}' +
    '.glw-opts select{background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:8px 10px;font:600 13px inherit;font-family:inherit;max-width:100%}' +
    '.glw-btn[aria-pressed="true"]{background:rgba(47,211,198,.22);border-color:var(--gC)}' +
    '.glw-btn.go{background:linear-gradient(135deg,var(--gC),#3fb6ff);color:#06221f;border-color:transparent}' +
    '@media (max-width:560px){.glw-tr{flex-wrap:wrap}.glw-tlw{flex-basis:100%;order:3}.glw-time{margin-left:auto}}' +
    '.glw-ln .ed{border:1px solid rgba(255,255,255,.16);background:none;color:#fff;border-radius:8px;height:28px;padding:0 8px;cursor:pointer;font-weight:800;font-size:11px}';
  function css2() { if (!document.getElementById('glw-css2')) document.head.insertAdjacentHTML('beforeend', '<style id="glw-css2">' + CSS2 + '</style>'); }
  function lowMem() { try { return (navigator.deviceMemory && navigator.deviceMemory <= 4) || /iPhone|iPad|Android/i.test(navigator.userAgent); } catch (e) { return false; } }
  function ctx() {
    if (!E.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; E.ctx = new AC({ latencyHint: 'playback' });
      var comp = E.ctx.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
      E.master = E.ctx.createGain(); E.master.gain.value = 0.95; E.master.connect(comp); comp.connect(E.ctx.destination);
      ['inst', 'voc', 'add'].forEach(function (k) { E.g[k] = E.ctx.createGain(); });
      E.g.vocDuck = E.ctx.createGain();
      E.g.voc.connect(E.g.vocDuck); E.g.vocDuck.connect(E.master); E.g.inst.connect(E.master); E.g.add.connect(E.master);
    }
    if (E.ctx.state === 'suspended') E.ctx.resume();
    return E.ctx;
  }
  function decode(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (res, rej) { ctx().decodeAudioData(ab, res, rej); }); }).then(function (b) {
      if (b.numberOfChannels < 2 || !lowMem()) return b;
      var m = ctx().createBuffer(1, b.length, b.sampleRate), o = m.getChannelData(0), l = b.getChannelData(0), r = b.getChannelData(1);
      for (var i = 0; i < b.length; i++) o[i] = (l[i] + r[i]) * 0.5;
      return m;
    });
  }
  var V = function () { return D.versions[E.ver]; };
  var bl = function () { return 240 / V().bpm; };
  var per = function () { return 60 / V().bpm; };
  var T = function (b) { return V().bar1 + b * bl(); };
  var NB = function () { return Math.floor((V().dur - V().bar1) / bl()); };
  var add = function (id) { return D.adds.filter(function (x) { return x.id === id; })[0]; };
  function loadVer(id) {
    if (!D.versions[id]) id = D.def;
    if (E.ver === id && E.buf.inst) return Promise.resolve();
    stop(true); E.ver = id; E.buf = {}; E.pos = 0;
    var my = ++E.loading, Vv = D.versions[id];
    status('Loading the ' + Vv.label + ' stems…');
    return Promise.all([decode(BASE + Vv.inst), decode(BASE + Vv.voc)]).then(function (b) {
      if (my !== E.loading) return;
      E.buf = { inst: b[0], voc: b[1] }; status(''); ui();
    }).catch(function () { status('Could not load the stems. Check your connection and tap play again.'); });
  }
  function gbuf(id) {
    var A = add(id); if (!A) return Promise.reject();
    return E.gbuf[id] || (E.gbuf[id] = decode(BASE + A.f).catch(function (e) { delete E.gbuf[id]; throw e; }));
  }
  /* slots = phrase lines where a section starts */
  function slots() { var n = NB(); return V().sec.filter(function (s) { return s.b > 0 && s.b < n; }).map(function (s) { return s.b; }).concat([n]); }
  function secAt(b) { var s = V().sec, r = s[0]; s.forEach(function (x) { if (x.b <= b) r = x; }); return r; }
  function slotName(b) { if (b >= NB()) return 'End of the song (bar ' + (b + 1) + ')'; return 'Before ' + secAt(b).n + ' (bar ' + (b + 1) + ')'; }
  /* build the arrangement in "virtual" time */
  function build() {
    var b = bl(), p = per(), segs = [], lays = [], duck = [], v = 0, cur = 0, Vv = V();
    var bed = Vv.bed || [16, 24];
    if (E.prev) {
      var A = add(E.prev.id), n = E.prev.to - E.prev.from;
      segs.push({ k: 'bed', bars: n + 1, v: 0, e: (n + 1) * b, bed: bed });
      lays.push({ A: A, from: E.prev.from, to: E.prev.to, v: b });
      return { segs: segs, lays: lays, duck: duck, total: (n + 1) * b + p };
    }
    var ins = E.ins.slice().sort(function (x, y) { return x.at - y.at || (x.mode === 'space' ? -1 : 1); });
    var shift = function (songT, inclusive) { var s = 0; ins.forEach(function (I) { if (I.mode === 'space' && (inclusive ? T(I.at) <= songT + 1e-6 : T(I.at) < songT - 1e-6)) s += (I.to - I.from) * b; }); return s; };
    ins.forEach(function (I) {
      if (I.mode !== 'space') return;
      var t = Math.min(T(I.at), Vv.dur);
      if (t > cur) { segs.push({ k: 'song', s: cur, e: t, v: v }); v += t - cur; cur = t; }
      var n = I.to - I.from;
      segs.push({ k: 'bed', bars: n, v: v, e: v + n * b, bed: bed, I: I });
      lays.push({ A: add(I.id), from: I.from, to: I.to, v: v, I: I });
      duck.push([v - p, v, 0.35]);
      v += n * b;
    });
    if (cur < Vv.dur) { segs.push({ k: 'song', s: cur, e: Vv.dur, v: v }); v += Vv.dur - cur; }
    ins.forEach(function (I) {
      if (I.mode === 'space') return;
      var at = T(I.at) + shift(T(I.at), true), n = I.to - I.from;
      lays.push({ A: add(I.id), from: I.from, to: I.to, v: at, I: I, over: 1 });
      duck.push([at - p / 2, at + n * b, 0.06]);
    });
    return { segs: segs, lays: lays, duck: duck, total: v };
  }
  function songToV(songT) { var a = build(), r = null; a.segs.forEach(function (s) { if (r == null && s.k === 'song' && songT >= s.s - 1e-6 && songT <= s.e + 1e-6) r = s.v + (songT - s.s); }); return r == null ? songT : r; }
  function src(buf, dest, when, off, dur, fin, fout) {
    if (dur <= 0.005) return;
    var c = ctx(), n = c.createBufferSource(), g = c.createGain(); n.buffer = buf; n.connect(g); g.connect(dest);
    var X = 0.008;
    g.gain.setValueAtTime(fin ? 0 : 1, when); if (fin) g.gain.linearRampToValueAtTime(1, when + fin);
    g.gain.setValueAtTime(1, Math.max(when + (fin || 0), when + dur - (fout || X))); g.gain.linearRampToValueAtTime(0, when + dur + X);
    n.start(when, Math.max(0, off), dur + X); E.nodes.push(n); return g;
  }
  function schedule(pos) {
    killNodes();
    var c = ctx(), A = build(), now = c.currentTime + 0.08, b = bl();
    E.arr = A; E.c0 = now; E.p0 = pos;
    A.segs.forEach(function (s) {
      var ve = s.k === 'song' ? s.v + (s.e - s.s) : s.e;
      if (ve <= pos) return;
      if (s.k === 'song') {
        var st = Math.max(s.v, pos), off = s.s + (st - s.v), when = now + (st - pos), dur = (s.v + (s.e - s.s)) - st;
        src(E.buf.inst, E.g.inst, when, off, dur, st > s.v || pos > 0 ? 0.008 : 0, 0.008);
        src(E.buf.voc, E.g.voc, when, off, dur, st > s.v || pos > 0 ? 0.008 : 0, 0.04);
      } else {
        var bedLen = s.bed[1] - s.bed[0];
        for (var k = 0; k < s.bars; k++) {
          var bs = s.v + k * b, be = bs + b; if (be <= pos) continue;
          var st2 = Math.max(bs, pos), bar = s.bed[0] + (k % bedLen);
          /* play contiguous bars of the bed in one go */
          var run = 1; while (k + run < s.bars && ((k + run) % bedLen) !== 0) run++;
          var end = bs + run * b;
          src(E.buf.inst, E.g.inst, now + (st2 - pos), T(bar) + (st2 - bs), end - st2, 0.008, 0.008);
          k += run - 1;
        }
      }
    });
    A.lays.forEach(function (L) {
      var B = E.gbuf[L.A.id] && E.gbuf[L.A.id].__b; if (!B) return;
      var p = per(), lead = Math.min(p, L.A.b0 + L.from * b);
      var cs = L.A.b0 + L.from * b - lead, len = (L.to - L.from) * b + lead + p * 0.5;
      len = Math.min(len, B.duration - cs);
      var vs = L.v - lead, ve = vs + len; if (ve <= pos) return;
      var st = Math.max(vs, pos);
      var g = src(B, E.g.add, now + (st - pos), cs + (st - vs), ve - st, st > vs ? 0.01 : 0.03, p * 0.45);
      if (g) { var gg = ctx().createGain(); gg.gain.value = L.A.g || 1; try { g.disconnect(); } catch (e) {} g.connect(gg); gg.connect(E.g.add); }
    });
    var dg = E.g.vocDuck.gain; dg.cancelScheduledValues(c.currentTime); dg.setValueAtTime(1, now);
    A.duck.forEach(function (d) {
      if (d[1] <= pos) return;
      var a = now + Math.max(0, d[0] - pos), z = now + (d[1] - pos), r = Math.min(0.08, (z - a) / 3);
      dg.setValueAtTime(1, a); dg.linearRampToValueAtTime(d[2], a + r); dg.setValueAtTime(d[2], Math.max(a + r, z - r)); dg.linearRampToValueAtTime(1, z + 0.02);
    });
  }
  function killNodes() { E.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} }); E.nodes = []; }
  function levels() {
    if (!E.ctx) return; var t = E.ctx.currentTime;
    ['voc', 'inst', 'add'].forEach(function (k) { var on = E.solo ? E.solo === k : !E.mute[k]; E.g[k].gain.setTargetAtTime(on ? (E.lvl[k] == null ? 1 : E.lvl[k]) : 0, t, 0.02); });
  }
  function now() { return E.playing ? E.p0 + Math.max(0, E.ctx.currentTime - E.c0) : E.pos; }
  function total() { return (E.arr || build()).total; }
  function need() {
    var ids = {}; (E.prev ? [E.prev] : E.ins).forEach(function (I) { ids[I.id] = 1; });
    var ps = Object.keys(ids).filter(function (id) { return !(E.gbuf[id] && E.gbuf[id].__b); }).map(function (id) { return gbuf(id).then(function (b) { E.gbuf[id].__b = b; }); });
    return Promise.all(ps);
  }
  function play(from) {
    ctx(); levels(); pauseOthers();
    if (!E.buf.inst) { status('Loading the stems…'); loadVer(E.ver).then(function () { if (E.buf.inst) play(from); }); return; }
    var pending = E.ins.concat(E.prev ? [E.prev] : []).some(function (I) { return !(E.gbuf[I.id] && E.gbuf[I.id].__b); });
    if (pending) status('Loading the guest verses…');
    need().then(function () {
      if (pending) status('');
      E.playing = true; E.arr = build();
      var p = from != null ? from : E.pos; if (p >= E.arr.total - 0.3) p = 0;
      schedule(p);
      clearInterval(E.timer); E.timer = setInterval(tick, 120); ui();
    }).catch(function () { status('Could not load a guest verse. Try again.'); });
  }
  function stop(silent) {
    if (E.playing) E.pos = now();
    E.playing = false; clearInterval(E.timer); killNodes();
    if (E.ctx) { var dg = E.g.vocDuck.gain; dg.cancelScheduledValues(E.ctx.currentTime); dg.setValueAtTime(1, E.ctx.currentTime); }
    if (!silent) ui();
  }
  function tick() {
    if (!E.playing) return;
    if (now() >= total()) { var wasPrev = !!E.prev; stop(true); E.pos = 0; if (wasPrev) { E.prev = null; E.arr = build(); } ui(); return; }
    ui(true);
  }
  function seek(t) { t = Math.max(0, Math.min(t, total() - 0.3)); E.pos = t; if (E.playing) schedule(t); ui(); }
  function changed(keepPos) { /* arrangement changed: keep playing from the same song moment */
    var was = E.playing, t = now(); E.arr = build();
    if (was) { stop(true); play(Math.min(t, E.arr.total - 0.5)); } else { E.pos = Math.min(E.pos, E.arr.total - 0.5); ui(); }
  }
  function pauseOthers() {
    try { [].forEach.call(document.querySelectorAll('audio,video'), function (m) { if (!m.paused) m.pause(); }); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('ibz:exclusive', { detail: { by: 'golow' } })); } catch (e) {}
    try { window.BlendStudio && window.BlendStudio.stop && window.BlendStudio.stop(); } catch (e) {}
  }
  function nextFree(after) { var s = slots(), used = E.ins.map(function (I) { return I.at; }); for (var i = 0; i < s.length; i++) if (s[i] > (after || 0) && used.indexOf(s[i]) < 0) return s[i]; return s[s.length - 1]; }
  function openEditor(id, I, slot) {
    var A = add(id) || D.adds[0];
    E.edit = I ? { I: I, id: I.id, from: I.from, to: I.to, at: I.at, mode: I.mode } : { id: A.id, from: A.def[0], to: A.def[1], at: slot != null ? slot : nextFree(), mode: 'space' };
    if (E.prev) { stop(true); E.prev = null; }
    ui(); var ed = R && R.querySelector('.glw-ed'); if (ed && ed.scrollIntoView) ed.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function commitEdit() {
    var e = E.edit; if (!e) return;
    if (E.prev) { stop(true); E.prev = null; }
    var I = e.I || { id: e.id }; I.id = e.id; I.from = e.from; I.to = e.to; I.at = e.at; I.mode = e.mode;
    if (!e.I) E.ins.push(I);
    E.edit = null; E.preset = null; var A = add(I.id);
    status(A.a + ' · bars ' + (I.from + 1) + '–' + I.to + ' ' + (I.mode === 'space' ? 'gets its own ' + (I.to - I.from) + ' bars of open beat, ' : 'goes over the song, ') + slotName(I.at).toLowerCase());
    changed();
    if (!E.playing) { E.pos = Math.max(0, songToV(T(I.at)) - bl() * 2); play(E.pos); }
  }
  function previewEdit() {
    var e = E.edit; if (!e) return;
    if (E.prev) { stop(); E.prev = null; E.arr = build(); ui(); return; }
    stop(true); E.prev = { id: e.id, from: e.from, to: e.to }; E.arr = build(); E.pos = 0; play(0);
  }
  function applyPreset(P, autoplay) {
    stop(true); E.prev = null; E.edit = null;
    E.ins = (P.ins || []).map(function (x) { var A = add(x.id); return { id: x.id, at: x.at, from: x.from != null ? x.from : A.def[0], to: x.to != null ? x.to : A.def[1], mode: x.mode || 'space' }; });
    E.preset = P.id;
    return loadVer(P.ver).then(function () { E.arr = build(); E.pos = P.from != null ? songToV(T(P.from)) : 0; ui(); if (autoplay) play(E.pos); });
  }
  function shareUrl() {
    var u = location.origin + '/golow/' + E.ver;
    var l = E.ins.map(function (I) { return [I.id, I.at, I.from, I.to, I.mode === 'space' ? 's' : 'o'].join('.'); }).join(',');
    return u + (l ? '?i=' + encodeURIComponent(l) : '');
  }

  /* ---------- UI ---------- */
  var R = null, stEl = null;
  function status(t) { if (stEl) stEl.textContent = t || ''; }
  function studioHTML() {
    var vs = Object.keys(D.versions);
    return '<div class="glw-top"><img alt="" src="' + BASE + D.cover + '"><div><h2><em>Go Low</em> Studio</h2><p>L.A.X ft. Wizkid · split into stems · tap a <b>+</b> on the song to give a guest artist their own open beat</p></div>' +
      '<button class="glw-x" type="button" aria-label="Close" data-a="close">×</button></div>' +
      '<div class="glw-seg" role="tablist">' + vs.map(function (k) { return '<button type="button" data-ver="' + k + '">' + esc(D.versions[k].label) + '</button>'; }).join('') + '</div>' +
      '<div class="glw-pre">' + D.presets.map(function (p) { return '<button type="button" class="glw-pc" data-pre="' + p.id + '"><b>' + esc(p.t) + '</b><small>' + esc(p.d) + '</small><i>' + esc(p.tag || '') + '</i></button>'; }).join('') + '</div>' +
      '<div class="glw-tr"><button type="button" class="glw-play" data-a="play" aria-label="Play">' + PLAY + '</button><div class="glw-tlw"><div class="glw-slots"></div><div class="glw-tl" data-a="tl"></div></div><span class="glw-time"></span></div>' +
      '<div class="glw-st" aria-live="polite"></div>' +
      '<div class="glw-edw"></div>' +
      '<div class="glw-lanes"></div>' +
      '<div class="glw-h3">Add an artist <small>· pick any part of their verse; the beat opens up so they rap on it</small></div>' +
      '<div class="glw-adds"></div>' +
      '<div class="glw-row"><button type="button" class="glw-btn" data-a="share">Copy link to this mix</button><button type="button" class="glw-btn" data-a="clear">Clear guests</button><a class="glw-btn" href="/golow/" data-a="page" style="text-decoration:none">Open full page</a></div>' +
      '<p class="glw-note">' + esc(D.note || '') + '</p>';
  }
  function lane(k, name, sub) {
    var on = E.solo ? E.solo === k : !E.mute[k];
    return '<div class="glw-ln"><b>' + esc(name) + '<small>' + esc(sub) + '</small></b>' +
      '<button type="button" class="glw-m" data-mute="' + k + '" aria-pressed="' + (!!E.mute[k]) + '">M</button>' +
      '<button type="button" class="glw-m s" data-solo="' + k + '" aria-pressed="' + (E.solo === k) + '">S</button>' +
      '<input type="range" min="0" max="1.4" step="0.01" value="' + (E.lvl[k] == null ? 1 : E.lvl[k]) + '" data-lvl="' + k + '" aria-label="' + esc(name) + ' level"' + (on ? '' : ' style="opacity:.5"') + '></div>';
  }
  function editorHTML() {
    var e = E.edit; if (!e) return '';
    var A = add(e.id), n = A.bars;
    var bars = A.act.slice(0, n).map(function (a, i) { var on = i >= e.from && i < e.to; return '<div class="glw-bar' + (on ? ' in' : '') + '" data-bi="' + i + '" style="height:' + Math.round(20 + 80 * a) + '%"><i>' + (i + 1) + '</i></div>'; }).join('');
    var sl = slots().map(function (b) { return '<option value="' + b + '"' + (b === e.at ? ' selected' : '') + '>' + esc(slotName(b)) + '</option>'; }).join('');
    var len = e.to - e.from;
    return '<div class="glw-ed"><h4>' + esc(A.a + ' · ' + A.t) + '</h4><p>' + esc(A.fit) + '. Tap a bar to start there, tap again further on to end there, or drag the sliders.</p>' +
      '<div class="glw-bars" data-a="bars">' + bars + '</div>' +
      '<div class="glw-rng"><span>Start</span><input type="range" min="0" max="' + (n - 1) + '" step="1" value="' + e.from + '" data-er="from"><b>bar ' + (e.from + 1) + '</b>' +
      '<span>End</span><input type="range" min="1" max="' + n + '" step="1" value="' + e.to + '" data-er="to"><b>bar ' + e.to + '</b></div>' +
      '<div class="glw-opts"><span style="font-size:12.5px">' + len + ' bar' + (len === 1 ? '' : 's') + ' ·</span>' + [2, 4, 8, 12].filter(function (k) { return k <= n; }).map(function (k) { return '<button type="button" class="glw-btn" data-len="' + k + '" aria-pressed="' + (len === k) + '">' + k + '</button>'; }).join('') + '<button type="button" class="glw-btn" data-len="all">All ' + n + '</button></div>' +
      '<div class="glw-opts"><select data-a="slot" aria-label="Where in Go Low">' + sl + '</select>' +
      '<button type="button" class="glw-btn" data-mode="space" aria-pressed="' + (e.mode === 'space') + '">Own space: beat opens up</button>' +
      '<button type="button" class="glw-btn" data-mode="over" aria-pressed="' + (e.mode === 'over') + '">Over the song</button></div>' +
      '<div class="glw-opts"><button type="button" class="glw-btn" data-a="prev">' + (E.prev ? '■ Stop preview' : '▶ Hear it on the beat') + '</button>' +
      '<button type="button" class="glw-btn go" data-a="commit">' + (e.I ? 'Update' : 'Drop it in') + '</button><button type="button" class="glw-btn" data-a="cancel">Cancel</button></div></div>';
  }
  function ui(light) {
    if (!R || !D || !E.ver) return;
    var A = E.arr || (E.arr = build()), tot = A.total, t = now();
    var ph = R.querySelector('.glw-ph'); if (ph) ph.style.left = (100 * Math.min(t, tot) / tot) + '%';
    var tm = R.querySelector('.glw-time'); if (tm) tm.textContent = fmt(t) + ' / ' + fmt(tot);
    var pb = R.querySelector('.glw-play'); if (pb) { pb.innerHTML = E.playing ? PAUSE : PLAY; pb.setAttribute('aria-label', E.playing ? 'Pause' : 'Play'); }
    if (light) return;
    [].forEach.call(R.querySelectorAll('[data-ver]'), function (b) { b.setAttribute('aria-pressed', b.dataset.ver === E.ver); });
    [].forEach.call(R.querySelectorAll('[data-pre]'), function (b) { b.setAttribute('aria-pressed', b.dataset.pre === E.preset); });
    var Vv = V(), pc = function (x) { return (100 * x / tot) + '%'; }, h = '';
    if (E.prev) {
      var Ap = add(E.prev.id);
      h = '<div class="glw-sp" style="left:0;width:100%">Preview · ' + esc(Ap.a) + ' · bars ' + (E.prev.from + 1) + '–' + E.prev.to + '<small>on the Go Low verse beat</small></div>';
    } else {
      A.segs.forEach(function (s) {
        if (s.k === 'song') {
          Vv.sec.forEach(function (x, i) {
            var a = i ? T(x.b) : 0, z = Vv.sec[i + 1] ? T(Vv.sec[i + 1].b) : Vv.dur; a = Math.max(a, s.s); z = Math.min(z, s.e); if (z - a < 0.05) return;
            h += '<div class="glw-sec' + (x.h ? ' h' : '') + '" style="left:' + pc(s.v + a - s.s) + ';width:' + pc(z - a) + '">' + esc(x.n) + '</div>';
          });
        } else { var Ai = add(s.I.id); h += '<div class="glw-sp" style="left:' + pc(s.v) + ';width:' + pc(s.e - s.v) + '">' + esc(Ai.a) + '<small>' + s.bars + ' bars open beat</small></div>'; }
      });
      A.lays.forEach(function (L) { if (!L.over) return; h += '<div class="glw-lay" style="left:' + pc(L.v) + ';width:' + pc((L.to - L.from) * bl()) + '">' + esc(L.A.a) + '</div>'; });
    }
    var tl = R.querySelector('.glw-tl'); tl.innerHTML = h + '<div class="glw-ph" style="left:' + pc(Math.min(t, tot)) + '"></div>';
    var so = R.querySelector('.glw-slots');
    so.innerHTML = E.prev ? '' : slots().map(function (b) {
      var x = T(b) >= Vv.dur ? A.total : songToVBefore(b);
      return '<button type="button" class="glw-slot' + (E.edit && E.edit.at === b ? ' on' : '') + '" data-slot="' + b + '" style="left:' + pc(x) + '" title="' + esc('Add a verse: ' + slotName(b)) + '" aria-label="' + esc('Add a verse: ' + slotName(b)) + '">+</button>';
    }).join('');
    R.querySelector('.glw-edw').innerHTML = editorHTML();
    var ln = R.querySelector('.glw-lanes');
    ln.innerHTML = lane('inst', 'Beat', 'Go Low instrumental · ' + Vv.bpm.toFixed(0) + ' BPM · ' + Vv.key) + lane('voc', 'L.A.X + Wizkid vocal', Vv.label + ' acapella') +
      (E.ins.length ? lane('add', 'Guest verses', E.ins.map(function (I) { return add(I.id).a; }).join(', ')) : '') +
      E.ins.map(function (I, i) { var Ai = add(I.id); return '<div class="glw-ln"><b>' + esc(Ai.a + ' · ' + Ai.t) + '<small>Bars ' + (I.from + 1) + '–' + I.to + ' of the verse · ' + esc(slotName(I.at)) + ' · ' + (I.mode === 'space' ? 'own space' : 'over the song') + '</small></b><div class="glw-mv"><button type="button" data-mv="-1" data-i="' + i + '" aria-label="Earlier slot">◀</button><button type="button" data-mv="1" data-i="' + i + '" aria-label="Later slot">▶</button><button type="button" class="ed" data-ed="' + i + '">Edit</button><button type="button" data-i="' + i + '" data-rm="1" aria-label="Remove">×</button></div></div>'; }).join('');
    R.querySelector('.glw-adds').innerHTML = D.adds.map(function (Ad) { var on = E.edit && E.edit.id === Ad.id;
      return '<button type="button" class="glw-add' + (on ? ' on' : '') + '" data-add="' + Ad.id + '" aria-pressed="' + !!on + '"><span>' + esc(Ad.a) + '<small>' + esc(Ad.t) + ' · ' + esc(Ad.fit) + '</small></span></button>'; }).join('');
    var pg = R.querySelector('[data-a="page"]'); if (pg) { pg.href = shareUrl().replace(location.origin, ''); pg.style.display = /^\/golow/.test(location.pathname) ? 'none' : ''; }
  }
  function songToVBefore(b) { var A = E.arr || build(), t = T(b), r = t; A.segs.forEach(function (s) { if (s.k === 'song' && t >= s.s - 1e-6 && t <= s.e + 1e-6) r = s.v + (t - s.s); }); /* before any space inserted at this bar */ var sp = A.segs.filter(function (s) { return s.k === 'bed' && s.I && s.I.at === b; })[0]; return sp ? sp.v : r; }
  function setEdit(k, v) {
    var e = E.edit; if (!e) return; var n = add(e.id).bars;
    if (k === 'from') { e.from = Math.max(0, Math.min(v, n - 1)); if (e.to <= e.from) e.to = e.from + 1; }
    if (k === 'to') { e.to = Math.max(1, Math.min(v, n)); if (e.from >= e.to) e.from = e.to - 1; }
    if (k === 'len') { if (v === 'all') { e.from = 0; e.to = n; } else { e.to = Math.min(n, e.from + v); e.from = Math.max(0, e.to - v); } }
    if (E.prev) { E.prev = { id: e.id, from: e.from, to: e.to }; changed(); }
    ui();
  }
  function bind(root, onClose) {
    var pick = null;
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button,a,[data-a="tl"],.glw-bar'); if (!t || !root.contains(t)) return;
      var a = t.dataset.a;
      if (t.classList.contains('glw-bar')) {
        var i = +t.dataset.bi, ed = E.edit; if (!ed) return;
        if (pick == null || i < pick) { pick = i; ed.from = i; ed.to = Math.min(add(ed.id).bars, Math.max(ed.to, i + 1)); if (ed.to - ed.from > 16) ed.to = ed.from + 8; }
        else { ed.to = i + 1; pick = null; }
        setEdit('from', ed.from); return;
      }
      if (a === 'close') { stop(); onClose && onClose(); return; }
      if (a === 'play') { if (E.playing) stop(); else { E.prev = null; play(); } ui(); return; }
      if (a === 'tl') { if (E.prev) return; var r = t.getBoundingClientRect(); seek(total() * (e.clientX - r.left) / r.width); return; }
      if (a === 'share') { var u = shareUrl(); try { if (navigator.share) navigator.share({ title: 'Go Low · my mix on Ibiza', url: u }).catch(function () {}); else navigator.clipboard.writeText(u); status('Link copied: ' + u); } catch (er) { status(u); } return; }
      if (a === 'clear') { E.ins = []; E.edit = null; E.preset = null; changed(); status('Guests cleared. Back to the original song.'); return; }
      if (a === 'prev') { previewEdit(); return; }
      if (a === 'commit') { commitEdit(); return; }
      if (a === 'cancel') { if (E.prev) { stop(true); E.prev = null; } E.edit = null; E.arr = build(); ui(); return; }
      if (t.dataset.slot != null) { var sb = +t.dataset.slot; if (E.edit) { E.edit.at = sb; ui(); } else openEditor((D.adds[0] || {}).id, null, sb); status('Pick an artist and the part of their verse for ' + slotName(sb).toLowerCase() + '.'); return; }
      if (t.dataset.mode) { if (E.edit) { E.edit.mode = t.dataset.mode; ui(); } return; }
      if (t.dataset.len) { setEdit('len', t.dataset.len === 'all' ? 'all' : +t.dataset.len); return; }
      if (t.dataset.ver) { var was = E.playing; E.preset = null; stop(true); E.prev = null; E.ver = null; loadVer(t.dataset.ver).then(function () { var n = NB(); E.ins = E.ins.filter(function (I) { return I.at <= n; }); E.arr = build(); E.pos = 0; ui(); if (was) play(0); }); ui(); return; }
      if (t.dataset.pre) { var P = D.presets.filter(function (p) { return p.id === t.dataset.pre; })[0]; if (P) { applyPreset(P, true); status(P.d); } return; }
      if (t.dataset.add) { var keepAt = E.edit && !E.edit.I ? E.edit.at : null; openEditor(t.dataset.add, null, keepAt); return; }
      if (t.dataset.mute) { var k = t.dataset.mute; E.mute[k] = !E.mute[k]; levels(); ui(); return; }
      if (t.dataset.solo) { var s = t.dataset.solo; E.solo = E.solo === s ? '' : s; levels(); ui(); return; }
      if (t.dataset.ed != null) { var I0 = E.ins[+t.dataset.ed]; if (I0) openEditor(I0.id, I0); return; }
      if (t.dataset.i != null) {
        var I = E.ins[+t.dataset.i]; if (!I) return;
        if (t.dataset.rm) { E.ins.splice(+t.dataset.i, 1); if (E.edit && E.edit.I === I) E.edit = null; changed(); return; }
        var sl = slots(), j = sl.indexOf(I.at), nj = j + (+t.dataset.mv); if (j < 0) { j = 0; nj = 0; }
        if (nj >= 0 && nj < sl.length) { I.at = sl[nj]; E.preset = null; status(add(I.id).a + ' moved: ' + slotName(I.at).toLowerCase()); changed(); }
      }
    });
    root.addEventListener('input', function (e) {
      var d = e.target.dataset || {};
      if (d.lvl) { E.lvl[d.lvl] = +e.target.value; levels(); }
      if (d.er) setEdit(d.er, +e.target.value);
    });
    root.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.a === 'slot' && E.edit) { E.edit.at = +e.target.value; ui(); } });
  }
  function render(host, opts, onClose) {
    css(); css2(); host.classList.add('glw');
    host.innerHTML = '<div class="glw-box"><p style="opacity:.7">Loading Go Low…</p></div>';
    return data().then(function () {
      var box = host.querySelector('.glw-box'); box.innerHTML = studioHTML(); R = box; stEl = box.querySelector('.glw-st');
      if (opts.page) { var x = box.querySelector('.glw-x'); x && x.remove(); }
      bind(box, onClose);
      var ver = D.versions[opts.ver] ? opts.ver : D.def;
      if (opts.ins && opts.ins.length) {
        E.preset = null; E.ins = opts.ins.filter(function (I) { return add(I.id); }).map(function (I) { var A = add(I.id); return { id: I.id, at: I.at, from: I.from != null ? I.from : A.def[0], to: I.to != null ? I.to : A.def[1], mode: I.mode || 'space' }; });
        E.ver = null; return loadVer(ver).then(function () { E.arr = build(); ui(); if (opts.autoplay) play(0); });
      }
      var P = D.presets.filter(function (p) { return p.id === opts.preset; })[0] || D.presets.filter(function (p) { return p.ver === ver && !(p.ins || []).length; })[0];
      if (P) return applyPreset(P, !!opts.autoplay);
      return loadVer(ver).then(function () { ui(); });
    }).then(function () { if (!E._ui) { E._ui = 1; setInterval(function () { if (E.playing) ui(true); }, 250); } });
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
    var o = {};
    var m = /[?&]i=([^&]+)/.exec(q || '');
    if (m) o.ins = decodeURIComponent(m[1]).split(',').map(function (s) { var p = s.split('.'); return { id: p[0], at: +p[1], from: p[2] != null ? +p[2] : null, to: p[3] != null ? +p[3] : null, mode: p[4] === 'o' ? 'over' : 'space' }; }).filter(function (x) { return x.id && !isNaN(x.at); });
    var l = /[?&]l=([^&]+)/.exec(q || ''); /* v1 links: guest over the song at a bar */
    if (l && !o.ins) o.ins = decodeURIComponent(l[1]).split(',').map(function (s) { var p = s.split('.'); return { id: p[0], at: p[1] != null ? +p[1] : 93, mode: 'over' }; }).filter(function (x) { return x.id; });
    var p = /[?&]p=([\w-]+)/.exec(q || ''); if (p) o.preset = p[1];
    return o;
  }

  /* card at the top of Blend Studio */
  function cardHTML() {
    return '<button type="button" class="glw-card" aria-label="Open Go Low Studio"><img alt="" src="' + BASE + 'cover.jpg"><span><span class="glw-tag">New · Remix + Leak</span><b>L.A.X ft. Wizkid · Go Low</b><small>Split into stems. Give Rema, Davido or Asake their own open beat, any part of their verse.</small>' +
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
