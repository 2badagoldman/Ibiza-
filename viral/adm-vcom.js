/* Ibiza admin: Viral comments moderation (Dec 3 2026). Reads /api/vcomments?op=mod (owner only).
   viral-core.js adds only this script to /admin; it adds its own nav item + section, like the Support inbox does.
   Reported comments come first. 3 reports from different people hide a comment until you decide here. */
(function () {
  var L = [], BANS = [], F = 'rep', busy = false, loaded = false;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ago = function (t) { var s = (Date.now() - t) / 1e3; return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : s < 604800 ? Math.round(s / 86400) + ' d ago' : new Date(t).toLocaleDateString(); };
  var tok = function () { try { var u = window.firebase && firebase.auth().currentUser; return u ? u.getIdToken() : Promise.resolve(''); } catch (e) { return Promise.resolve(''); } };
  var say = function (t) { var e = document.getElementById('toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 2600); };
  function call(op, b) {
    return tok().then(function (t) {
      return fetch('/api/vcomments?op=' + op, { method: b ? 'POST' : 'GET', headers: Object.assign({ authorization: 'Bearer ' + t }, b ? { 'content-type': 'application/json' } : {}), body: b ? JSON.stringify(b) : undefined, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status); return j; }); });
    });
  }
  function mount() {
    if (document.getElementById('s-vcom')) return true;
    var side = document.getElementById('side'), main = document.querySelector('.sec') && document.querySelector('.sec').parentNode; if (!side || !main) return false;
    var mk = function () { var d = document.createElement('div'); d.className = 'nav'; d.dataset.s = 'vcom'; d.innerHTML = '<i>💬</i>Comments<span class="cnt vcm-cnt" hidden></span>';
      d.addEventListener('click', function (e) { e.stopPropagation(); open(); }); return d; };
    [side, document.getElementById('mnav')].forEach(function (nav) { if (!nav) return; var after = nav.querySelector('.nav[data-s="support"]') || nav.querySelector('.nav[data-s="push"]'); var d = mk(); if (after && after.nextSibling) nav.insertBefore(d, after.nextSibling); else nav.appendChild(d); });
    var s = document.createElement('section'); s.className = 'sec'; s.id = 's-vcom'; main.appendChild(s); return true;
  }
  function open() {
    document.querySelectorAll('.nav').forEach(function (n) { n.classList.toggle('on', n.dataset.s === 'vcom'); });
    document.querySelectorAll('.sec').forEach(function (x) { x.classList.toggle('on', x.id === 's-vcom'); });
    var t = document.getElementById('title'); if (t) t.textContent = 'Viral comments'; try { history.replaceState(null, '', '#vcom'); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {} load(true);
  }
  function badge() { var n = L.filter(function (m) { return m.rp > 0 && m.h !== 2; }).length; document.querySelectorAll('.vcm-cnt').forEach(function (e) { e.textContent = n; e.hidden = !n; }); }
  function shell() {
    var s = document.getElementById('s-vcom'); if (!s || s.dataset.ok) return; s.dataset.ok = '1';
    s.innerHTML = '<div class="grid"><div class="card c12"><div class="ch"><div><h3>💬 Viral comments</h3><div class="sub">Comments on ibizadj.app/viral. Reported ones come first; 3 reports hide a comment until you show or remove it.</div></div>' +
      '<div class="acts"><button class="btn sm" id="vcm-r">↻ Refresh</button></div></div><div class="row" id="vcm-f" style="margin:4px 0 14px"></div><div class="col" id="vcm-list"></div></div></div>' +
      '<style>.vcm{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--panel2);margin-bottom:10px}.vcm.rep{border-color:rgba(255,79,163,.55)}.vcm.hid{opacity:.62}' +
      '.vcm-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px}.vcm-h a{color:inherit;opacity:.75}.vcm-b{margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}' +
      '.vcm-t{font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px;background:#f43f5e;color:#fff}.vcm-t.h{background:#64748b}.vcm-a{display:flex;gap:8px;flex-wrap:wrap}</style>';
    document.getElementById('vcm-r').onclick = function () { load(true); };
  }
  function draw() {
    shell(); var box = document.getElementById('vcm-list'); if (!box) return;
    var cnt = { rep: L.filter(function (m) { return m.rp > 0 && m.h !== 2; }).length, hid: L.filter(function (m) { return m.h; }).length, all: L.length, ban: BANS.length };
    document.getElementById('vcm-f').innerHTML = [['rep', 'Reported'], ['all', 'All'], ['hid', 'Hidden'], ['ban', 'Blocked people']].map(function (f) { return '<button class="btn sm' + (F === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + ' · ' + cnt[f[0]] + '</button>'; }).join('');
    document.querySelectorAll('#vcm-f .btn').forEach(function (b) { b.onclick = function () { F = b.dataset.f; draw(); }; });
    if (!loaded) { box.innerHTML = '<div class="sub">Loading comments…</div>'; return; }
    if (F === 'ban') { box.innerHTML = BANS.length ? BANS.map(function (b) { return '<div class="vcm"><div class="vcm-h"><b>' + esc(b.n || b.pid) + '</b><span>blocked ' + ago(b.at) + '</span><button class="btn sm" data-unban="' + esc(b.pid) + '" style="margin-left:auto">Unblock</button></div></div>'; }).join('') : '<div class="sub" style="padding:18px 0">Nobody is blocked.</div>';
      box.querySelectorAll('[data-unban]').forEach(function (b) { b.onclick = function () { call('modset', { act: 'unban', pid: b.dataset.unban }).then(function () { say('Unblocked'); load(true); }); }; }); return; }
    var rows = L.filter(function (m) { return F === 'all' || (F === 'rep' ? m.rp > 0 && m.h !== 2 : m.h); });
    if (!rows.length) { box.innerHTML = '<div class="sub" style="padding:18px 0">' + (F === 'rep' ? 'Nothing reported. All clear.' : 'No comments here yet.') + '</div>'; return; }
    box.innerHTML = rows.slice(0, 300).map(function (m) {
      return '<div class="vcm' + (m.rp ? ' rep' : '') + (m.h ? ' hid' : '') + '" data-s="' + esc(m.s) + '" data-c="' + esc(m.id) + '" data-pid="' + esc(m.pid) + '" data-n="' + esc(m.n) + '"><div class="vcm-h">' +
        (m.rp ? '<span class="vcm-t">' + m.rp + ' report' + (m.rp > 1 ? 's' : '') + (m.why && m.why.length ? ': ' + esc(m.why.join(', ')) : '') + '</span>' : '') + (m.h ? '<span class="vcm-t h">' + (m.h === 2 ? 'Removed by you' : 'Hidden by reports') + '</span>' : '') +
        '<b>' + esc(m.n) + '</b><span>' + ago(m.at) + '</span><a href="/viral/' + esc(m.s) + '#comments" target="_blank" rel="noopener">' + esc(m.s) + '</a><span>♥ ' + (m.lk || 0) + '</span></div>' +
        '<div class="vcm-b">' + esc(m.t) + '</div><div class="vcm-a">' + (m.h ? '<button class="btn sm" data-act="show">Show again</button>' : '<button class="btn sm" data-act="hide">Hide</button>') +
        '<button class="btn sm ghost" data-act="delete">Delete</button><button class="btn sm ghost" data-act="ban" style="margin-left:auto">Block this person</button></div></div>';
    }).join('');
    box.querySelectorAll('.vcm').forEach(function (el) {
      el.querySelectorAll('[data-act]').forEach(function (b) {
        b.addEventListener('click', function () {
          var a = b.dataset.act;
          if ((a === 'delete' || a === 'ban') && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = a === 'delete' ? 'Tap again to delete' : 'Tap again to block'; setTimeout(function () { if (b.isConnected) { delete b.dataset.sure; b.textContent = a === 'delete' ? 'Delete' : 'Block this person'; } }, 4000); return; }
          b.disabled = true;
          call('modset', { act: a, s: el.dataset.s, c: el.dataset.c, pid: el.dataset.pid, n: el.dataset.n }).then(function () { say({ hide: 'Hidden', show: 'Visible again', delete: 'Deleted', ban: 'Blocked: their comments are hidden' }[a]); load(true); })
            .catch(function (er) { b.disabled = false; say('Could not save: ' + er.message); });
        });
      });
    });
  }
  function load(force) {
    if (busy || (!force && loaded && Date.now() - load.at < 30e3)) { draw(); return; }
    busy = true; draw();
    call('mod').then(function (j) { L = j.list || []; BANS = j.bans || []; loaded = true; load.at = Date.now(); badge(); draw(); })
      .catch(function (er) { loaded = true; var b = document.getElementById('vcm-list'); if (b) b.innerHTML = '<div class="sub">Could not load comments (' + esc(er.message) + ').</div>'; })
      .then(function () { busy = false; });
  }
  load.at = 0;
  var tick = function () { var app = document.getElementById('app'); if (app && app.classList.contains('on') && document.visibilityState !== 'hidden') load(false); };
  var w = setInterval(function () { var app = document.getElementById('app'); if (app && app.classList.contains('on')) { if (!mount()) return; clearInterval(w); tick(); setInterval(tick, 180e3); if (location.hash === '#vcom') open(); } }, 1000);
})();
