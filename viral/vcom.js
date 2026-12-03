/* Ibiza · Viral Hits likes + comments, YouTube style (Dec 3 2026).
   Feed: like + comment counts on the right rail, comments open in a bottom sheet over the video (the video keeps playing).
   Watch pages: like button with a count, "Liked by …" strip and the full comment section under the video.
   Guests read everything and can like (counted per device). Commenting needs an Ibiza account: an inline sign-in box sits
   where the comment box goes (no popups). Firebase loads only when it is needed. Names carry data-vf-pid/-name/-photo
   so the Viral friends layer can open a person card. API: /api/vcomments. */
(function () {
  'use strict';
  var D = document, W = window, API = '/api/vcomments';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var fmt = function (n) { n = +n || 0; return n < 1000 ? '' + n : n < 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : n < 1e6 ? Math.round(n / 1e3) + 'K' : (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'; };
  var ago = function (t) { var s = (Date.now() - t) / 1e3; return s < 60 ? 'now' : s < 3600 ? Math.floor(s / 60) + 'm' : s < 86400 ? Math.floor(s / 3600) + 'h' : s < 604800 ? Math.floor(s / 86400) + 'd' : s < 2.6e6 ? Math.floor(s / 604800) + 'w' : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
  var LS = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };
  var did = LS('ibz.vc.did'); if (!did) { did = (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).replace(/[^a-z0-9]/g, ''); LS('ibz.vc.did', did); }
  var liked = {}; try { liked = JSON.parse(LS('ibz.vc.l') || '{}') || {}; } catch (_) {}
  var saveLiked = function () { LS('ibz.vc.l', JSON.stringify(liked)); };
  var IHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  var ICM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c5.2 0 9 3.4 9 7.7s-3.8 7.7-9 7.7c-1 0-2-.1-2.9-.4L4.5 20.6l1.2-3.9C4 15.3 3 13.4 3 11.2 3 6.9 6.8 3.5 12 3.5z"/></svg>';
  var ISEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>';
  var IDOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  var IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.2a11 11 0 0 0 0 9.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>';

  /* ---------- sign-in (Firebase compat, same account as the app; loaded on demand) ---------- */
  var FB = '10.14.1', authP = null, user = null, authReady = false, listeners = [];
  function load(src) { return new Promise(function (ok, no) { var s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; D.head.appendChild(s); }); }
  function auth() {
    if (authP) return authP;
    authP = (W.firebase && W.firebase.auth ? Promise.resolve() : fetch('/api/config').then(function (r) { return r.json(); }).then(function (cfg) {
      var fbc = cfg.firebase || cfg; if (!fbc || !fbc.apiKey) throw new Error('config');
      W.__vcCfg = location.hostname === 'ibizadj.app' ? Object.assign({}, fbc, { authDomain: location.hostname }) : fbc;
      return load('https://www.gstatic.com/firebasejs/' + FB + '/firebase-app-compat.js').then(function () { return load('https://www.gstatic.com/firebasejs/' + FB + '/firebase-auth-compat.js'); });
    })).then(function () {
      var fb = W.firebase; if (!fb.apps.length) fb.initializeApp(W.__vcCfg);
      var a = fb.auth(); try { a.getRedirectResult().catch(function () {}); } catch (_) {}
      return new Promise(function (ok) { a.onAuthStateChanged(function (u) { user = u && !u.isAnonymous ? u : null; authReady = true; listeners.forEach(function (f) { try { f(user); } catch (_) {} }); ok(a); }); });
    });
    authP.catch(function () { authP = null; });
    return authP;
  }
  function token() { return user ? user.getIdToken() : Promise.resolve(''); }
  var inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|Snapchat|Line\//i.test(navigator.userAgent);
  function signInBox(why) {
    return '<div class="vc-in"><b>' + esc(why || 'Join the conversation') + '</b><span>Sign in with your Ibiza account to comment, and your likes show your name.</span>' +
      (inApp ? '<span class="vc-inapp">Google sign-in is blocked inside this app. Tap ⋯ and choose "Open in browser", then sign in there.</span>'
        : '<button type="button" class="vc-g">' + IG + 'Continue with Google</button>') +
      '<a class="vc-more" href="/?signin=1">More ways to sign in</a></div>';
  }
  function google(btn) {
    btn.disabled = true; btn.classList.add('busy');
    auth().then(function (a) {
      var P = new W.firebase.auth.GoogleAuthProvider();
      return /iPhone|iPad|Android/i.test(navigator.userAgent) ? a.signInWithRedirect(P) : a.signInWithPopup(P);
    }).catch(function (e) { btn.disabled = false; btn.classList.remove('busy'); if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') say('Sign-in did not finish. Try again.'); });
  }
  function u13() { try { return W.IbizaViralFriends && W.IbizaViralFriends.age && W.IbizaViralFriends.age() === 'u13'; } catch (_) { return false; } }

  /* ---------- API ---------- */
  var docs = {}, counts = {};
  function call(op, body, qs) {
    return token().then(function (t) {
      var h = {}; if (t) h.authorization = 'Bearer ' + t; if (body) h['content-type'] = 'application/json';
      return fetch(API + '?op=' + op + (qs || ''), { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || 'http'); e.code = j.error || 'http'; throw e; } return j; }); });
  }
  function take(d) { if (!d || !d.s) return d; docs[d.s] = d; counts[d.s] = [d.likes, d.comments]; if (d.liked != null) { if (d.liked) liked[d.s] = 1; else delete liked[d.s]; saveLiked(); } paint(); return d; }
  function get(s, fresh) { if (docs[s] && !fresh) return Promise.resolve(docs[s]); return call('get', null, '&s=' + encodeURIComponent(s) + (user ? '' : '&g=1')).then(take); }
  var countsP = null;
  function loadCounts() { if (!countsP) countsP = fetch(API + '?op=counts').then(function (r) { return r.json(); }).then(function (j) { Object.keys(j.counts || {}).forEach(function (k) { if (!docs[k]) counts[k] = j.counts[k]; }); paint(); return counts; }).catch(function () { countsP = null; return counts; }); return countsP; }
  function paint(root) {
    (root || D).querySelectorAll('[data-vc-s][data-vc-k]').forEach(function (e) {
      var c = counts[e.dataset.vcS], k = e.dataset.vcK; if (!c) { e.textContent = k === 'c' ? '' : ''; return; }
      var n = k === 'l' ? c[0] : c[1]; e.textContent = n ? fmt(n) : (k === 'c' ? '' : '');
    });
    (root || D).querySelectorAll('[data-vc-like]').forEach(function (b) { b.classList.toggle('on', !!liked[b.dataset.vcLike]); });
  }
  /* like from anywhere (feed heart, double tap, watch page). Guests count per device; signed in = name shows in "Liked by". */
  function like(s, on) {
    on = !!on; if (on) liked[s] = 1; else delete liked[s]; saveLiked();
    var c = counts[s] || (counts[s] = [0, 0]); c[0] = Math.max(0, c[0] + (on ? 1 : -1)); paint();
    return call('like', { s: s, on: on ? 1 : 0, did: did }).then(take).catch(function () {});
  }

  /* ---------- rendering ---------- */
  var HUES = [330, 280, 200, 160, 30, 10, 250];
  function av(x, cls) {
    var h = HUES[(parseInt(String(x.pid || '0').slice(0, 2), 16) || 0) % HUES.length];
    return '<span class="vc-av' + (cls ? ' ' + cls : '') + '" data-vf-pid="' + esc(x.pid) + '" data-vf-name="' + esc(x.n) + '" data-vf-photo="' + esc(x.p || '') + '" style="--h:' + h + '">' +
      (x.p ? '<img src="' + esc(x.p) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : esc((x.n || '?').charAt(0).toUpperCase())) + '</span>';
  }
  function nameTag(x) { return '<b class="vc-nm" data-vf-pid="' + esc(x.pid) + '" data-vf-name="' + esc(x.n) + '" data-vf-photo="' + esc(x.p || '') + '">' + esc(x.n) + '</b>'; }
  function likedBy(d) {
    if (!d.likes) return '<div class="vc-lb empty">' + IHE + '<span>Be the first to like this</span></div>';
    var L = d.likers || [], shown = L.slice(0, 2), rest = d.likes - shown.length;
    return '<div class="vc-lb"><span class="vc-stack">' + L.slice(0, 3).map(function (x) { return av(x, 'sm'); }).join('') + '</span><span class="vc-lbt">' + IHE +
      (shown.length ? 'Liked by ' + shown.map(nameTag).join(', ') + (rest > 0 ? ' and <button type="button" class="vc-lball">' + fmt(rest) + ' other' + (rest > 1 ? 's' : '') + '</button>' : '')
        : fmt(d.likes) + ' like' + (d.likes > 1 ? 's' : '')) + '</span></div>' +
      (L.length > 2 ? '<div class="vc-lbx" hidden>' + L.map(function (x) { return '<span class="vc-lbi">' + av(x, 'sm') + nameTag(x) + '</span>'; }).join('') + (d.likes > d.named ? '<span class="vc-lbg">+ ' + fmt(d.likes - d.named) + ' guest' + (d.likes - d.named > 1 ? 's' : '') + '</span>' : '') + '</div>' : '');
  }
  function oneC(x, kids) {
    return '<div class="vc-c' + (x.re ? ' re' : '') + '" data-id="' + esc(x.id) + '">' + av(x) + '<div class="vc-cb"><div class="vc-ch">' + nameTag(x) + '<time>' + ago(x.at) + '</time></div>' +
      '<p>' + esc(x.t) + '</p><div class="vc-ca"><button type="button" class="vc-cl' + (x.ilk ? ' on' : '') + '" aria-label="Like comment">' + IHE + '<em>' + (x.lk ? fmt(x.lk) : '') + '</em></button>' +
      '<button type="button" class="vc-rp">Reply</button><button type="button" class="vc-mn" aria-label="More">' + IDOT + '</button></div>' +
      '<div class="vc-menu" hidden>' + (x.mine ? '<button type="button" data-a="del">Delete</button>' : '<span>Report:</span><button type="button" data-a="rep" data-w="spam">Spam</button><button type="button" data-a="rep" data-w="bully">Bullying</button><button type="button" data-a="rep" data-w="hate">Hate</button><button type="button" data-a="rep" data-w="sexual">Sexual</button>') + '</div>' +
      (kids || '') + '</div></div>';
  }
  function list(d, sort) {
    var top = d.c.filter(function (x) { return !x.re; }), kids = {};
    d.c.forEach(function (x) { if (x.re) (kids[x.re] = kids[x.re] || []).push(x); });
    var score = function (x) { var k = kids[x.id] ? kids[x.id].length : 0; return (x.lk || 0) * 3 + k * 2 + (x.mine ? 50 : 0) - (Date.now() - x.at) / 36e5 * 0.08; };
    top.sort(sort === 'new' ? function (a, b) { return b.at - a.at; } : function (a, b) { return score(b) - score(a); });
    if (!top.length) return '<div class="vc-none">' + ICM + '<b>No comments yet</b><span>Start the conversation.</span></div>';
    return top.map(function (x) { var k = (kids[x.id] || []).sort(function (a, b) { return a.at - b.at; }); return oneC(x, k.length ? '<div class="vc-kids">' + k.map(function (y) { return oneC(y); }).join('') + '</div>' : ''); }).join('');
  }
  var ERR = { hate: 'That comment breaks our community rules.', contact: 'No links, phone numbers or social handles in comments.', spam: 'That looks like spam.', slow_down: 'Slow down a little, then try again.', banned: 'This account can no longer comment.', sign_in: 'Sign in to comment.', empty: 'Write something first.' };

  /* one comments panel (used by the sheet and by watch pages) */
  function Panel(host, s, opt) {
    var P = { s: s, sort: 'top', re: '' };
    host.classList.add('vc-panel');
    host.innerHTML = '<div class="vc-head"><b class="vc-cnt">Comments</b><span class="vc-sort"><button type="button" data-o="top" class="on">Top</button><button type="button" data-o="new">Newest</button></span>' + (opt.close ? '<button type="button" class="vc-x" aria-label="Close">×</button>' : '') + '</div>' +
      '<div class="vc-likes"></div><div class="vc-list"><div class="vc-load"><i></i><i></i><i></i></div></div><div class="vc-foot"></div>';
    var $ = function (q) { return host.querySelector(q); }, cnt = $('.vc-cnt'), lk = $('.vc-likes'), ls = $('.vc-list'), ft = $('.vc-foot');
    function draw() {
      var d = docs[s]; if (!d) return;
      cnt.innerHTML = fmt(d.comments) + ' comment' + (d.comments === 1 ? '' : 's');
      lk.innerHTML = likedBy(d); ls.innerHTML = list(d, P.sort);
    }
    function foot() {
      if (!authReady) { ft.innerHTML = '<div class="vc-box ghost"><span class="vc-av me">·</span><span class="vc-ph">Add a comment…</span></div>'; return; }
      if (!user) { ft.innerHTML = signInBox(); return; }
      if (u13()) { ft.innerHTML = '<div class="vc-ro">Comments are read-only on this account.</div>'; return; }
      var me = { pid: 'me', n: user.displayName || 'You', p: user.photoURL || '' };
      ft.innerHTML = (P.re ? '<div class="vc-reto">Replying to <b>' + esc(P.reN) + '</b><button type="button" class="vc-recx" aria-label="Cancel reply">×</button></div>' : '') +
        '<form class="vc-box">' + av(me, 'me') + '<textarea rows="1" maxlength="500" placeholder="Add a comment…" aria-label="Add a comment" enterkeyhint="send"></textarea><button type="submit" class="vc-send" aria-label="Post" disabled>' + ISEND + '</button></form><div class="vc-err" aria-live="polite"></div>';
      var ta = ft.querySelector('textarea'), sb = ft.querySelector('.vc-send');
      if (P.pre) { ta.value = P.pre; P.pre = ''; setTimeout(function () { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 30); }
      sb.disabled = !ta.value.trim();
      ta.addEventListener('input', function () { sb.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px'; });
      ta.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!sb.disabled) ft.querySelector('form').requestSubmit ? ft.querySelector('form').requestSubmit() : sb.click(); } });
      ft.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault(); var t = ta.value.trim(); if (!t) return; sb.disabled = true; ta.disabled = true; var er = ft.querySelector('.vc-err'); er.textContent = '';
        call('post', { s: s, t: t, re: P.re || undefined }).then(function (d) {
          take(d); P.re = ''; draw(); foot(); var el = ls.querySelector('[data-id="' + d.posted + '"]'); if (el) { el.classList.add('new'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        }).catch(function (x) { ta.disabled = false; sb.disabled = false; er.textContent = ERR[x.code] || 'Could not post. Try again.'; if (x.code === 'sign_in') { user = null; foot(); } });
      });
    }
    host.addEventListener('click', function (e) {
      var t = e.target, b;
      if ((b = t.closest('.vc-sort button'))) { P.sort = b.dataset.o; host.querySelectorAll('.vc-sort button').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); return; }
      if (t.closest('.vc-x')) { opt.close(); return; }
      if (t.closest('.vc-g')) { google(t.closest('.vc-g')); return; }
      if (t.closest('.vc-lball')) { var x = host.querySelector('.vc-lbx'); if (x) x.hidden = !x.hidden; return; }
      if (t.closest('.vc-recx')) { P.re = ''; foot(); return; }
      if (t.closest('.vc-ghost') || t.closest('.vc-box.ghost')) { auth().then(foot); return; }
      var c = t.closest('.vc-c'); if (!c) return; var id = c.dataset.id, x0 = (docs[s].c || []).find(function (y) { return y.id === id; }); if (!x0) return;
      if (t.closest('.vc-cl')) {
        if (!user) { ft.scrollIntoView({ block: 'nearest' }); say('Sign in to like comments'); return; }
        var on = !x0.ilk; x0.ilk = on ? 1 : 0; x0.lk = Math.max(0, (x0.lk || 0) + (on ? 1 : -1)); var cb = t.closest('.vc-cl'); cb.classList.toggle('on', on); cb.querySelector('em').textContent = x0.lk ? fmt(x0.lk) : '';
        call('clike', { s: s, c: id, on: on ? 1 : 0 }).then(take).catch(function () {}); return;
      }
      if (t.closest('.vc-rp')) { var root = x0.re || x0.id; P.re = root; P.reN = x0.n; P.pre = x0.re ? '@' + x0.n + ' ' : ''; if (!authReady) auth().then(foot); else foot(); return; }
      if (t.closest('.vc-mn')) { var m = c.querySelector('.vc-menu'); m.hidden = !m.hidden; return; }
      if ((b = t.closest('.vc-menu button'))) {
        if (b.dataset.a === 'del') call('del', { s: s, c: id }).then(function (d) { take(d); draw(); }).catch(function () { say('Could not delete'); });
        else { call('report', { s: s, c: id, why: b.dataset.w }).then(function () { say('Thanks. Our team will review it.'); }).catch(function () { say('Could not report'); }); c.querySelector('.vc-menu').hidden = true; }
      }
    });
    listeners.push(function () { if (host.isConnected) { foot(); get(s, true).then(draw).catch(function () {}); } });
    get(s, !!opt.fresh).then(draw).catch(function () { ls.innerHTML = '<div class="vc-none"><b>Comments could not load</b><span>Check your connection.</span></div>'; });
    foot(); auth().catch(function () { authReady = true; foot(); });
    return P;
  }

  /* ---------- feed sheet ---------- */
  var sheet = null, sheetP = null;
  function open(s, opts) {
    opts = opts || {}; var host = opts.host || D.getElementById('vf') || D.body;
    if (!sheet) { sheet = D.createElement('div'); sheet.className = 'vc-sheet'; sheet.innerHTML = '<div class="vc-scrim"></div><div class="vc-card" role="dialog" aria-label="Comments"><div class="vc-grab"></div><div class="vc-body"></div></div>';
      sheet.querySelector('.vc-scrim').addEventListener('click', close);
      (function () { var y0 = null, card = sheet.querySelector('.vc-card'); card.addEventListener('touchstart', function (e) { if (e.target.closest('.vc-list,textarea')) return; y0 = e.touches[0].clientY; }, { passive: true });
        card.addEventListener('touchmove', function (e) { if (y0 == null) return; var dy = e.touches[0].clientY - y0; if (dy > 0) card.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
        card.addEventListener('touchend', function (e) { if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; card.style.transform = ''; if (dy > 90) close(); }); })();
      ['keydown', 'wheel', 'pointerup', 'touchmove'].forEach(function (ev) { sheet.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: ev !== 'keydown' }); });
    }
    if (sheet.parentNode !== host) host.appendChild(sheet);
    sheetP = Panel(sheet.querySelector('.vc-body'), s, { close: close, fresh: true });
    sheet.hidden = false; requestAnimationFrame(function () { sheet.classList.add('open'); }); D.documentElement.classList.add('vc-open');
  }
  function close() { if (!sheet) return; sheet.classList.remove('open'); D.documentElement.classList.remove('vc-open'); setTimeout(function () { if (!sheet.classList.contains('open')) sheet.hidden = true; }, 320); }
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet && sheet.classList.contains('open')) close(); });

  /* ---------- toast ---------- */
  var tEl = null, tT = 0;
  function say(t) { if (!tEl) { tEl = D.createElement('div'); tEl.className = 'vc-toast'; tEl.setAttribute('aria-live', 'polite'); D.body.appendChild(tEl); } tEl.textContent = t; tEl.classList.add('on'); clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove('on'); }, 2200); }

  /* ---------- watch pages: like button + inline comments ---------- */
  function mountWatch() {
    var sec = D.querySelector('section.vx-cm[data-vc-s]'); if (!sec) return;
    var s = sec.dataset.vcS;
    D.querySelectorAll('[data-vc-like]').forEach(function (b) {
      b.addEventListener('click', function () { var on = !liked[s]; like(s, on).then(function () { var p = sec.querySelector('.vc-likes'); if (p && docs[s]) p.innerHTML = likedBy(docs[s]); }); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
    });
    D.querySelectorAll('a[href="#comments"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
    var go = function () { if (sec._m) return; sec._m = 1; Panel(sec, s, {}); };
    if ('IntersectionObserver' in W) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' }); io.observe(sec); } else go();
    get(s).catch(function () {});
  }

  W.IbizaVCom = { open: open, close: close, like: like, paint: paint, counts: loadCounts, liked: function (s) { return !!liked[s]; }, signIn: auth };
  /* returning members: wake sign-in quietly after the page settles so likes carry their name (guests never load Firebase until they open comments) */
  var member = false; try { for (var i = 0; i < localStorage.length; i++) if (/^(ibz_prof_|firebase:authUser|sel_listen_(?!guest))/.test(localStorage.key(i))) { member = true; break; } } catch (_) {}
  if (member) setTimeout(function () { (W.requestIdleCallback || setTimeout)(function () { auth().catch(function () {}); }); }, 3500);
  loadCounts(); mountWatch();
})();
