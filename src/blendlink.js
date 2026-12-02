/* Ibiza blend links (Dec 2 2026): ibizadj.app/?blend=<slug> opens that ready-made blend.
   Browsers only allow sound after a tap, so a fresh visit shows one full-screen "Tap to play" layer for that blend;
   a tap anywhere starts it. If the visitor already tapped on the site, it just plays. */
(function () {
  'use strict';
  var q, id;
  try { q = new URLSearchParams(location.search); id = (q.get('blend') || '').toLowerCase(); } catch (e) { return; }
  if (!/^[a-z0-9-]{2,80}$/.test(id)) return;
  var slug = function (b) { return (b.vn + '-x-' + b.bn).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var tries = 0, done = false;
  function ready() { return window.IbizaAIBlends && window.IbizaAIBlends.list && window.BlendStudio; }
  function find() { var L = window.IbizaAIBlends.list; for (var i = 0; i < L.length; i++) if (slug(L[i]) === id || L[i].id === id) return i; return -1; }
  function clean() { try { q.delete('blend'); var s = q.toString(); history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {} }
  function go(i) { if (done) return; done = true; clean(); try { window.IbizaAIBlends.play(i); } catch (e) {} }
  function layer(i) {
    var b = window.IbizaAIBlends.list[i], c = b.c || '#ffcf3f';
    var DZ = 'https://cdn-images.dzcdn.net/images/cover/';
    var im = function (m) { var u = DZ + m + '/500x500-000000-80-0-0.jpg'; return '<img alt="" src="' + u + '" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=\'/api/img?u=' + encodeURIComponent(u) + '\'}">'; };
    var el = document.createElement('div');
    el.id = 'ibz-blendlink';
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', 'Play ' + b.t);
    el.innerHTML = '<style>#ibz-blendlink{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px;background:rgba(8,6,14,.94);color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#ibz-blendlink .ar{position:relative;width:min(72vw,300px);aspect-ratio:1.15}#ibz-blendlink .ar img{position:absolute;width:68%;aspect-ratio:1;object-fit:cover;border-radius:20px;background:#1a1426;box-shadow:0 24px 50px -20px #000}' +
      '#ibz-blendlink .ar img:first-child{left:0;top:0;transform:rotate(-5deg)}#ibz-blendlink .ar img+img{right:0;bottom:0;transform:rotate(4deg)}' +
      '#ibz-blendlink .t{font-weight:900;font-size:clamp(26px,6vw,40px);line-height:1.05;letter-spacing:-.02em;max-width:560px}#ibz-blendlink .s{opacity:.75;font-size:15px;max-width:460px}' +
      '#ibz-blendlink .pb{display:flex;align-items:center;gap:12px;height:64px;padding:0 32px 0 12px;border-radius:32px;background:#fff;color:#0b0912;font-weight:900;font-size:19px;animation:ibzbl 1.6s ease-in-out infinite}' +
      '#ibz-blendlink .pb i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:' + esc(c) + '}#ibz-blendlink .pb svg{width:22px;height:22px}' +
      '@keyframes ibzbl{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}@media(prefers-reduced-motion:reduce){#ibz-blendlink .pb{animation:none}}</style>' +
      '<div class="ar">' + im(b.vc) + im(b.bc) + '</div><div class="t">' + esc(b.t) + '</div><div class="s">' + esc(b.d) + '</div>' +
      '<div class="pb"><i><svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></i>Tap to play the blend</div>';
    var fire = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } el.remove(); go(i); };
    el.addEventListener('click', fire);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') fire(e); });
    document.body.appendChild(el);
  }
  (function wait() {
    if (!ready()) { if (++tries < 120) setTimeout(wait, 150); return; }
    var i = find(); if (i < 0) { clean(); return; }
    var ua = navigator.userActivation;
    if (ua && ua.hasBeenActive) go(i); else layer(i);
  })();
})();
