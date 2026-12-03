/* ibzheart.js v2: the crystal theme heart on EVERY page (Dan, Dec 3 2026).
   - Loads /themeroll.js (heart, move/hide, rhythm, theme takeover) on pages that do not have it yet.
   - One tap = the next theme, and the whole page changes (app: full takeover; other pages: a full colour layer;
     /viral: the Viral theme itself). Long-press on /viral = the full picker (palettes + nations).
   - Default spot: bottom right, parked clear of tabs, the mini player, the Ask bar, video rails and buttons.
   - Drag it anywhere (spot remembered); hover or press shows the x to hide it. ?heart=0 off. */
(function(){
  if (window.__ibzHall) return; window.__ibzHall = 2;
  try { if (/[?&]heart=0/.test(location.search)) return; } catch (e) {}
  var d = document, H = d.documentElement, P = location.pathname;
  var VIRAL = /^\/viral(\/|$)/.test(P);
  H.classList.add('ibz-hall'); if (VIRAL) H.classList.add('ibz-hall-vx');
  function app(){ return H.classList.contains('lux'); }
  function phone(){ try { return matchMedia('(max-width:720px)').matches || matchMedia('(hover:none) and (pointer:coarse)').matches; } catch (e) { return innerWidth <= 720; } }
  function get(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }

  /* 1) the heart itself lives in themeroll.js; bring it to pages that do not load it */
  if (!window.__ibzRoll && !d.querySelector('script[src*="/themeroll.js"]')) {
    var s = d.createElement('script'); s.src = '/themeroll.js?v=1'; s.async = true; (d.head || H).appendChild(s);
  }

  /* 2) a picked theme takes over pages outside the app too (the app has its own full takeover) */
  var PAL = {
    purple: ['#8b3dff', '#d946ef', '#0e0420'], rose: ['#ff6fa8', '#ffb3cf', '#1a0b14'], love: ['#e0144c', '#ff4d79', '#16040a'],
    red: ['#ff1f1f', '#ff7a1a', '#120202'], ocean: ['#1e90ff', '#00d4e8', '#03101a'], green: ['#16e07a', '#b6ff3b', '#03120a'],
    black: ['#ffffff', '#b8b8b8', '#000000'], white: ['#7c3aed', '#e0337a', '#f6f4fb']
  };
  var NAME = { auto: 'Auto', ibiza: 'Ibiza', purple: 'Purple', rose: 'Rose', love: 'Love', red: 'Red', ocean: 'Ocean', green: 'Green', black: 'Black', white: 'White', xmas: 'Christmas' };
  var css = '';
  for (var k in PAL) {
    css += 'html.ibz-hall:not(.lux):not(.ibz-hall-vx)[data-theme=' + k + ']{--ibzh-a:' + PAL[k][0] + ';--ibzh-b:' + PAL[k][1] + ';--ibzh-bg:' + PAL[k][2] + ';accent-color:' + PAL[k][0] + '}';
  }
  css += '#ibzh-wash,#ibzh-hue{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 1s ease}'
    /* hue layer recolours the whole page in the theme's colours; soft light keeps depth */
    + '#ibzh-hue{z-index:2147399999;background:linear-gradient(150deg,var(--ibzh-a,transparent),var(--ibzh-b,transparent));mix-blend-mode:color}'
    + '#ibzh-wash{z-index:2147400000;background:radial-gradient(70% 55% at 0% 0%,var(--ibzh-a,transparent),transparent 70%),radial-gradient(70% 55% at 100% 100%,var(--ibzh-b,transparent),transparent 70%),linear-gradient(180deg,var(--ibzh-a,transparent),var(--ibzh-b,transparent));mix-blend-mode:soft-light}'
    + 'html.ibzh-pick #ibzh-hue{opacity:.62}html.ibzh-pick #ibzh-wash{opacity:.6}'
    + 'html.ibzh-pick body{background-color:var(--ibzh-bg)!important;transition:background-color .8s}'
    + 'html.ibzh-pick[data-theme=black] #ibzh-hue{background:#808080;mix-blend-mode:saturation;opacity:.95}html.ibzh-pick[data-theme=black] #ibzh-wash{opacity:0}'
    + 'html.ibzh-pick[data-theme=white] #ibzh-hue{opacity:.35}html.ibzh-pick[data-theme=white] #ibzh-wash{background:linear-gradient(180deg,#fff,#efe9ff);opacity:.55}'
    + '#ibzh-edge{position:fixed;left:0;right:0;top:0;height:3px;z-index:2147400001;pointer-events:none;opacity:0;transition:opacity .8s;background:linear-gradient(90deg,var(--ibzh-a,transparent),var(--ibzh-b,transparent));box-shadow:0 0 14px var(--ibzh-a,transparent)}'
    + 'html.ibzh-pick #ibzh-edge{opacity:.9}'
    + 'html.ibzh-pick ::selection{background:var(--ibzh-a);color:#fff}'
    /* the app-only takeover layers have no colours to work with out here: keep them off, keep the tap bloom */
    + 'html.ibz-hall:not(.lux) #ibz-tfx,html.ibz-hall:not(.lux) #ibz-tfx2{display:none!important}'
    + 'html.ibz-hall:not(.lux) #ibz-tfx-bloom{--a:var(--ibzh-a);--b:var(--ibzh-b)}'
    /* the heart above page chrome on non-app pages; hidden under sheets and full-screen players */
    + 'html.ibz-hall:not(.lux) #ibz-th,html.ibz-hall:not(.lux) #ibz-thl,html.ibz-hall:not(.lux) #ibz-thtab{z-index:2147400002}'
    + 'html.ibz-hall.vc-open #ibz-th,html.ibz-hall.vc-open #ibz-thl{opacity:0!important;pointer-events:none!important}'
    /* phones: the heart is always there (tidy passes had parked it), in the free spot found below */
    + 'html.ibz-hall.ibzh-ph:not(.ibz-thhid):not(.ibzm-full):not(.ibzm-rest):not(.akd-open):not(.lx-gallery) #ibz-th.show{display:flex!important;visibility:visible!important}'
    + 'html.ibz-hall.ibzh-ph #ibz-th{width:44px!important;height:44px!important}'
    + 'html.ibz-hall.ibzh-ph #ibz-thl,html.ibz-hall-vx #ibz-thl{display:none!important}'
    + 'html.ibz-hall #ibz-thtab{bottom:var(--ibzh-tab,140px)!important}'
    /* /viral: the site heart takes over the top-bar gem (it sat right by the IBIZA wordmark) */
    + 'html.ibzh-has .vf-thb{display:none!important}'
    /* theme name, a see-through glass pill for 1.6 s */
    + '#ibzh-say{position:fixed;z-index:2147400003;padding:8px 14px;border-radius:999px;background:rgba(12,10,20,.42);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgba(255,255,255,.22);color:#fff;font:700 13px/1 Inter,system-ui,sans-serif;letter-spacing:.03em;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s}'
    + '#ibzh-say.on{opacity:1;transform:none}';
  var st = d.createElement('style'); st.id = 'ibz-hall'; st.textContent = css; (d.head || H).appendChild(st);

  function picked(){ var p = get('ibzTheme'); return p && PAL[p] ? p : null; }
  function sync(){
    if (app() || VIRAL) { H.classList.remove('ibzh-pick'); return; }
    var p = picked();
    /* outside the app nothing else sets the saved theme, so set it here (scroll-roll may still change it on Auto) */
    if (p && H.getAttribute('data-theme') !== p) H.setAttribute('data-theme', p);
    H.classList.toggle('ibzh-pick', !!(p && H.getAttribute('data-theme') === p));
    var m = d.querySelector('meta[name=theme-color]');
    if (m && p) m.setAttribute('content', PAL[p][2]);
  }
  function layers(){
    if (app() || VIRAL || !d.body || d.getElementById('ibzh-wash')) return;
    ['ibzh-hue', 'ibzh-wash', 'ibzh-edge'].forEach(function(id){ var e = d.createElement('div'); e.id = id; e.setAttribute('aria-hidden', 'true'); d.body.appendChild(e); });
  }
  new MutationObserver(function(){ var p = picked(); H.classList.toggle('ibzh-pick', !app() && !VIRAL && !!(p && H.getAttribute('data-theme') === p)); })
    .observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('storage', function(e){ if (e.key === 'ibzTheme') sync(); });

  var sayEl, sayT;
  function say(t){
    var b = d.getElementById('ibz-th'); if (!b || !d.body || !t) return;
    if (!sayEl) { sayEl = d.createElement('div'); sayEl.id = 'ibzh-say'; sayEl.setAttribute('role', 'status'); sayEl.setAttribute('aria-live', 'polite'); d.body.appendChild(sayEl); }
    var r = b.getBoundingClientRect(); sayEl.textContent = t;
    var w = sayEl.offsetWidth || 90, x = r.left - w - 10; if (x < 8) x = r.right + 10;
    sayEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'; sayEl.style.top = (r.top + r.height / 2 - 15) + 'px';
    sayEl.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(function(){ sayEl.classList.remove('on'); }, 1600);
  }

  /* 3) tap = next theme, everywhere. Long-press on /viral = the full picker. */
  var lpT = 0, lpAt = 0, lpX = 0, lpY = 0;
  d.addEventListener('pointerdown', function(e){
    var b = e.target && e.target.closest && e.target.closest('#ibz-th'); if (!b || e.target.closest('#ibz-thx')) return;
    lpX = e.clientX; lpY = e.clientY; clearTimeout(lpT);
    lpT = setTimeout(function(){
      lpT = 0; if (b.classList.contains('ibz-drag')) return;
      lpAt = Date.now();
      b.classList.add('ibz-touch'); setTimeout(function(){ b.classList.remove('ibz-touch'); }, 3000);   /* shows the x */
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (_) {}
      var V = window.IbizaViralTheme; if (VIRAL && V && V.open) { try { V.open(); } catch (_) {} }
    }, 550);
  }, true);
  addEventListener('pointermove', function(e){ if (lpT && Math.abs(e.clientX - lpX) + Math.abs(e.clientY - lpY) > 7) { clearTimeout(lpT); lpT = 0; } }, true);
  addEventListener('pointerup', function(){ clearTimeout(lpT); lpT = 0; }, true);
  addEventListener('pointercancel', function(){ clearTimeout(lpT); lpT = 0; }, true);
  d.addEventListener('contextmenu', function(e){ if (e.target && e.target.closest && e.target.closest('#ibz-th')) e.preventDefault(); }, true);

  function vNext(){
    var V = window.IbizaViralTheme; if (!V || !V.list || !V.set) return false;
    var all = V.list() || [], pal = all.filter(function(x){ return !/^nat-/.test(x); }), now = V.get ? V.get() : 'auto';
    var i = pal.indexOf(now), nx = pal[(i + 1) % pal.length] || 'auto';
    V.set(nx); put('ibzTheme', nx === 'auto' ? 'auto' : nx);
    return nx;
  }
  d.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('#ibz-th');
    if (!b || e.target.closest('#ibz-thx')) return;
    if (b.__ibzJustDragged && Date.now() - b.__ibzJustDragged < 400) return;         /* themeroll swallows it */
    if (lpAt && Date.now() - lpAt < 900) { lpAt = 0; e.preventDefault(); e.stopImmediatePropagation(); return; }   /* long-press was the picker */
    if (VIRAL) {
      var nx = vNext();
      if (nx) { e.preventDefault(); e.stopImmediatePropagation(); try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) {} say(NAME[nx] || nx); }
      return;
    }
    setTimeout(function(){ sync(); if (phone() && !app()) say(NAME[get('ibzTheme') || 'auto'] || ''); }, 80);
  }, true);

  /* /viral: one theme across the site. A theme picked on another page shows here too (nation picks stay). */
  if (VIRAL) {
    var vSync = function(){
      var V = window.IbizaViralTheme; if (!V || !V.set || !V.get) return false;
      var p = get('ibzTheme'), vt = get('ibz.vf.th') || '';
      if (p && p !== 'ibiza' && p !== 'xmas' && !/^nat-/.test(vt) && V.get() !== p && (PAL[p] || p === 'auto')) V.set(p);
      return true;
    };
    var vt0 = 0, vIv = setInterval(function(){ if (vSync() || ++vt0 > 40) clearInterval(vIv); }, 250);
  }

  /* 4) placement. Bottom right by default, parked just above whatever sits in that corner (tabs, mini player,
     Ask bar, video rails, buttons). Once dragged, the heart stays where the person put it. */
  var SZ = 44, GAP = 10, EDGE = 14;
  function obstacle(x, y, b){
    var els = d.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === H || el === d.body || (b && b.contains(el)) || /^(ibz-thtab|ibz-thl|ibzh-say|ibzh-wash|ibzh-hue|ibzh-edge)$/.test(el.id)) continue;
      var hit = el.closest && el.closest('button,a,[role=button],input,select,textarea,video[controls],.vf-rail,.vf-meta,.vf-dj');
      for (var n = el, depth = 0; n && n !== d.body && depth < 14; n = n.parentElement, depth++) {
        var cs = getComputedStyle(n);
        if (cs.position === 'fixed' || cs.position === 'sticky') {
          var r = n.getBoundingClientRect();
          if (r.width >= innerWidth * 0.92 && r.height >= innerHeight * 0.9) {     /* full-screen feed / backdrop */
            if (hit && hit !== n) return hit.getBoundingClientRect();              /* ...but its buttons count */
            break;
          }
          return r;
        }
      }
    }
    return null;
  }
  function savedPos(){ var v = get('ibzThPos'); if (!v) return null; var a = v.split(','); return isFinite(+a[0]) && isFinite(+a[1]) ? [+a[0], +a[1]] : null; }
  function setPos(b, r, bt){
    b.style.setProperty('left', 'auto', 'important'); b.style.setProperty('top', 'auto', 'important');
    b.style.setProperty('right', r, 'important'); b.style.setProperty('bottom', bt, 'important');
    var l = d.getElementById('ibz-thl');
    if (l) { l.style.right = 'calc(' + r + ' + ' + (SZ + 10) + 'px)'; l.style.bottom = 'calc(' + bt + ' + 8px)'; }
  }
  var lastPos = '';
  function park(){
    var b = d.getElementById('ibz-th');
    H.classList.toggle('ibzh-ph', phone());
    if (!b) return;
    H.classList.add('ibzh-has');
    if (b.classList.contains('ibz-drag') || H.classList.contains('ibzm-full') || H.classList.contains('ibz-thhid')) return;
    var sp = savedPos();
    if (sp) {
      var w = b.offsetWidth || SZ, r0 = Math.max(6, Math.min(innerWidth - w - 6, sp[0])), b0 = Math.max(6, Math.min(innerHeight - w - 6, sp[1]));
      var k0 = 's' + r0 + ',' + b0; if (k0 === lastPos) return; lastPos = k0;
      setPos(b, r0 + 'px', b0 + 'px'); H.style.setProperty('--ibzh-tab', (b0 + 2) + 'px'); return;
    }
    var x = innerWidth - EDGE - SZ / 2, ih = innerHeight, bottom = 16, y = ih - 6, guard = 0;
    while (y > ih * 0.3 && guard++ < 30) {
      var r = obstacle(x, y, b) || obstacle(x - 14, y, b) || obstacle(x + 14, y, b);
      if (r) { y = r.top - 2; bottom = Math.max(bottom, ih - r.top + GAP); continue; }
      var r2 = obstacle(x, y - SZ / 2, b) || obstacle(x, y - SZ + 4, b) || obstacle(x - 14, y - SZ / 2, b);
      if (r2) { y = r2.top - 2; bottom = Math.max(bottom, ih - r2.top + GAP); continue; }
      break;
    }
    if (bottom > ih * 0.7) bottom = 16;                               /* nowhere clear: plain corner */
    var key = 'p' + bottom + ',' + innerWidth; if (key === lastPos) return; lastPos = key;
    setPos(b, 'calc(' + EDGE + 'px + env(safe-area-inset-right,0px))', 'max(' + bottom + 'px, calc(env(safe-area-inset-bottom,0px) + 16px))');
    H.style.setProperty('--ibzh-tab', (bottom + 2) + 'px');
  }
  /* while dragging, keep the dragged spot winning over any page rule */
  addEventListener('pointermove', function(){
    var b = d.getElementById('ibz-th'); if (!b || !b.classList.contains('ibz-drag')) return;
    requestAnimationFrame(function(){ var r = b.style.right, bt = b.style.bottom; if (r && bt && b.style.getPropertyPriority('right') !== 'important') setPos(b, r, bt); });
  });
  addEventListener('pointerup', function(){ setTimeout(function(){ lastPos = ''; park(); }, 60); });
  var pq = 0;
  function soon(){ if (pq) return; pq = setTimeout(function(){ pq = 0; try { park(); } catch (e) {} }, 250); }
  function resized(){ lastPos = ''; soon(); }

  function boot(){ sync(); layers(); soon(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
  addEventListener('load', soon); addEventListener('resize', resized); addEventListener('orientationchange', resized);
  setTimeout(soon, 1500); setTimeout(soon, 4500);
  /* bars come and go (mini player appears, Ask opens, sheets, the next video): re-check now and then, cheap */
  setInterval(function(){ if (!d.hidden) { lastPos = lastPos.charAt(0) === 's' ? lastPos : ''; soon(); } }, 3000);
  setInterval(sync, 4000);
})();
