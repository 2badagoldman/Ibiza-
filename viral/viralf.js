/* Ibiza · Viral Hits "For you" feed (Dec 3 2026, v2: IBIZA DJ party mode).
   v2: every device opens /viral into the feed; the master IBIZA DJ deals the set (fresh order each visit,
   videos that hold people longest first), talks over the switches, crossfades track to track, never stops.
   The Crate (grid button) holds every hit; tap one and the DJ plays it next. Lock-screen controls via Media Session.
   Full-screen vertical feed: one hit per screen, autoplays, slides to the next when it ends, nonstop.
   Order = best hits first, shuffled every visit, tuned on this device by what the viewer watches through,
   skips, replays, likes, comments or shares (localStorage), plus anonymous crowd counts (watch %, skips, replays, shares;
   no ids, never Kids / under-13) via /api/vcomments?op=ev|stats. v3 (Dec 3 08:43): For-you brain + endless smart dealing. Phones: /viral opens here
   (Browse tab = the cinema page). All devices: /viral/scroll. ?feed=0 turns the phone takeover off. */
(function(){
  'use strict';
  var D=document,H=D.documentElement,root=D.getElementById('vf');if(!root)return;
  var MODE=root.dataset.mode||'scroll';
  if(MODE==='home'&&!H.classList.contains('vf-on'))return;
  var KEY='ibz.vf.1',st={s:{},r:[],a:{}};
  try{var raw=localStorage.getItem(KEY);if(raw)st=JSON.parse(raw)||st;st.s=st.s||{};st.r=st.r||[];st.a=st.a||{}}catch(_){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(_){}}
  function sig(slug){return st.s[slug]||(st.s[slug]={n:0,w:0,k:0,l:0})}
  var ICP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  var IHE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
  var ISH='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  var IFV='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M10 9.5v5l4.5-2.5z"/></svg>';
  var ISND='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var ICM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c5.2 0 9 3.4 9 7.7s-3.8 7.7-9 7.7c-1 0-2-.1-2.9-.4L4.5 20.6l1.2-3.9C4 15.3 3 13.4 3 11.2 3 6.9 6.8 3.5 12 3.5z"/></svg>';
  var VC=function(){return window.IbizaVCom};
  var ICR='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>';
  var IUP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M6 15l6-6 6 6"/></svg>';
  var IDN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>';
  var GEM='<svg class="ibz-gem" viewBox="-1 -1 26 26" aria-hidden="true"><defs><linearGradient id="vfGemSh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".45" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="vfGemClip"><polygon points="12,22.2 3.1,13.4 1.3,8.4 3.4,4.3 7.1,2.7 10.3,3.9 12,6.4 13.7,3.9 16.9,2.7 20.6,4.3 22.7,8.4 20.9,13.4"/></clipPath></defs><g><polygon points="3.4,4.3 7.1,2.7 7,8.3" fill="#ffffff"/><polygon points="7.1,2.7 10.3,3.9 7,8.3" fill="#ffd0e4"/><polygon points="10.3,3.9 12,6.4 7,8.3" fill="#ffa9c6"/><polygon points="12,6.4 12,12.6 7,8.3" fill="#ff5c93"/><polygon points="1.3,8.4 3.4,4.3 7,8.3" fill="#f6d8ff"/><polygon points="1.3,8.4 7,8.3 3.1,13.4" fill="#ff7ea8"/><polygon points="3.1,13.4 7,8.3 12,12.6" fill="#ff4f86"/><polygon points="3.1,13.4 12,12.6 12,22.2" fill="#e0236a"/><polygon points="20.6,4.3 16.9,2.7 17,8.3" fill="#ffb3cc"/><polygon points="16.9,2.7 13.7,3.9 17,8.3" fill="#ffb8d2"/><polygon points="13.7,3.9 12,6.4 17,8.3" fill="#fff0f7"/><polygon points="12,6.4 12,12.6 17,8.3" fill="#ff5a8f"/><polygon points="22.7,8.4 20.6,4.3 17,8.3" fill="#ff6d9c"/><polygon points="22.7,8.4 17,8.3 20.9,13.4" fill="#f23d79"/><polygon points="20.9,13.4 17,8.3 12,12.6" fill="#ff86ad"/><polygon points="20.9,13.4 12,12.6 12,22.2" fill="#b8124f"/></g><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".3" stroke-linejoin="round"><polygon points="3.4,4.3 7.1,2.7 7,8.3"/><polygon points="7.1,2.7 10.3,3.9 7,8.3"/><polygon points="10.3,3.9 12,6.4 7,8.3"/><polygon points="12,6.4 12,12.6 7,8.3"/><polygon points="1.3,8.4 3.4,4.3 7,8.3"/><polygon points="1.3,8.4 7,8.3 3.1,13.4"/><polygon points="3.1,13.4 7,8.3 12,12.6"/><polygon points="3.1,13.4 12,12.6 12,22.2"/><polygon points="20.6,4.3 16.9,2.7 17,8.3"/><polygon points="16.9,2.7 13.7,3.9 17,8.3"/><polygon points="13.7,3.9 12,6.4 17,8.3"/><polygon points="12,6.4 12,12.6 17,8.3"/><polygon points="22.7,8.4 20.6,4.3 17,8.3"/><polygon points="22.7,8.4 17,8.3 20.9,13.4"/><polygon points="20.9,13.4 17,8.3 12,12.6"/><polygon points="20.9,13.4 12,12.6 12,22.2"/></g><polygon points="12,22.2 3.1,13.4 1.3,8.4 3.4,4.3 7.1,2.7 10.3,3.9 12,6.4 13.7,3.9 16.9,2.7 20.6,4.3 22.7,8.4 20.9,13.4" fill="none" stroke="#ffe3ee" stroke-width=".55" stroke-linejoin="round"/><g clip-path="url(#vfGemClip)"><rect class="ibz-gem-sweep" x="-14" y="-2" width="28" height="28" fill="url(#vfGemSh)"/></g><path class="ibz-sp1" d="M5.8 1.0000000000000004L6.548 3.652L9.2 4.4L6.548 5.148000000000001L5.8 7.800000000000001L5.052 5.148000000000001L2.4 4.4L5.052 3.652Z" fill="#fff"/><path class="ibz-sp2" d="M19.2 11.899999999999999L19.794 14.006L21.9 14.6L19.794 15.193999999999999L19.2 17.3L18.605999999999998 15.193999999999999L16.5 14.6L18.605999999999998 14.006Z" fill="#fff"/><path class="ibz-sp3" d="M16.8 1.5L17.262 3.138L18.900000000000002 3.6L17.262 4.062L16.8 5.7L16.338 4.062L14.700000000000001 3.6L16.338 3.138Z" fill="#fff"/></svg>';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}

  /* ---------- ranking: best first, fresh shuffle each visit, learns per device ---------- */
  /* For-you brain v3: curated prior that fades as real data comes in, crowd quality (Bayesian watch-through, skips,
     replays, shares, likes, comments), this viewer's taste for each artist (learned live, decays), item signals,
     exploration for hits this viewer hasn't met yet, never a repeat inside the last few, a little shuffle. */
  var G={},GC={};
  function arts(it){return artistsOf(it).split('|').filter(Boolean)}
  function aff(it){var a=arts(it),t=0;a.forEach(function(x){t+=st.a[x]||0});return a.length?t/a.length:0}
  function learn(it,d){if(!it||!d)return;var k=Object.keys(st.a);k.forEach(function(x){st.a[x]*=.985;if(Math.abs(st.a[x])<.02)delete st.a[x]});
    arts(it).forEach(function(x){st.a[x]=Math.max(-2.5,Math.min(4,(st.a[x]||0)+d))})}
  function crowd(it){var g=G[it.slug],p=g?g[0]:0,m=8,comp=g?(g[1]/100+.5*m)/(p+m):.5,sk=g?(g[2]+.25*m)/(p+m):.25,c=GC[it.slug]||[0,0];
    var eng=Math.log(1+c[0]+2*c[1]+(g?3*g[4]+2*g[3]+g[5]:0))/Math.log(22+p*.5);
    return{q:comp-.7*(sk-.25)+.35*Math.min(eng,1.5),p:p}}
  function score(it,n){
    var cr=crowd(it),prior=1/(1+cr.p/60);
    var s=(3-it.rank*(2.4/Math.max(n,1)))*(.45+.55*prior); // curated order = best first, until the crowd knows better
    if(it.type==='video')s+=1.2;                     // videos hold people longest
    if(it.added&&Date.now()-Date.parse(it.added)<3*864e5)s+=.5; // fresh drops get a spin
    s+=2.4*(cr.q-.5);                                // what everyone watches through
    var g=st.s[it.slug];
    if(g&&g.n){s+=1.6*(g.w/g.n-.5);s-=1.1*(g.k/g.n);if(g.l)s+=1.2;if(g.rp)s+=.5*Math.min(g.rp,3);if(g.c)s+=.5;if(g.sh)s+=.8}
    else s+=.7/Math.sqrt(1+cr.p/12);                 // explore: not met yet on this device
    var a=aff(it);s+=1.5*(a/(1+Math.abs(a)));         // this viewer's artists
    var ri=st.r.indexOf(it.slug);if(ri>-1)s-=ri<3?5:1.6*(1-ri/12); // seen lately: let others through
    return s+Math.random()*.9;                        // shuffle
  }
  function artistsOf(it){return(it.va||'')+'|'+(it.ba||'')}
  function order(list,avoid){
    var sc=list.map(function(it){return{it:it,s:score(it,list.length)}}).sort(function(a,b){return b.s-a.s});
    var out=[],last=avoid||null;
    while(sc.length){
      var k=0;for(var i=0;i<sc.length;i++){if(!last||!share(sc[i].it,last)){k=i;break}}
      last=sc.splice(k,1)[0].it;out.push(last);
    }
    if(!avoid){var fv=out.findIndex(function(x){return x.type==='video'});if(fv>0)out.unshift(out.splice(fv,1)[0])} // open on a video: it can autoplay
    return out;
  }
  function share(a,b){var x=artistsOf(a).split('|'),y=artistsOf(b).split('|');return x.some(function(v){return v&&y.indexOf(v)>-1})}

  /* ---------- DOM ---------- */
  root.innerHTML='<div class="vf-top"><a class="vf-logo" href="/" aria-label="Ibiza home">IBIZA</a><nav class="vf-tabs"><a href="#" class="on" data-t="feed">For you</a>'+(MODE==='home'?'<a href="#" data-t="browse">Browse</a>':'<a href="/viral" data-t="browse">Browse</a>')+'</nav><button class="vf-thb" type="button" aria-label="Themes">'+GEM+'<i class="vf-thf" hidden></i></button><button class="vf-crb" type="button" aria-label="All viral hits">'+ICR+'</button></div><div class="vf-thw" aria-hidden="true"><i class="vf-thfl"></i></div><div class="vf-ths" role="dialog" aria-label="Themes"></div>'+
    '<div class="vf-dj" aria-live="polite"><span class="vf-djeq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>IBIZA DJ</b><span class="vf-djl">Warming up the party…</span></div>'+
    '<button class="vf-snd" type="button" aria-label="Sound on">'+ISND+'<span>Tap anywhere to start the party</span></button>'+
    '<div class="vf-crate" hidden><div class="vf-crh"><b>The Crate</b><span>every viral hit, in tonight\'s DJ order. Tap one and it plays next.</span><button type="button" class="vf-crx" aria-label="Close">×</button></div><div class="vf-crg"></div></div>'+
    '<div class="vf-nav"><button type="button" data-d="-1" aria-label="Previous">'+IUP+'</button><button type="button" data-d="1" aria-label="Next">'+IDN+'</button></div>'+
    '<div class="vf-mx" hidden><div class="vf-mxs"><video class="vf-mxd" playsinline webkit-playsinline muted preload="auto"></video><video class="vf-mxd" playsinline webkit-playsinline muted preload="auto"></video><video class="vf-mxd" playsinline webkit-playsinline muted preload="auto"></video><div class="vf-mxc"></div></div><div class="vf-mxbar"></div><div class="vf-mxt"><div class="vf-mxk"><span class="vf-djeq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>IBIZA DJ · Opening megamix <em></em></div><div class="vf-mxa"></div><div class="vf-mxn"></div></div><button type="button" class="vf-mxskip">Skip intro</button></div>'+
    '<div class="vf-hint" aria-hidden="true">'+IUP+'<span>Swipe up for the next hit</span></div><div class="vf-feed" role="feed" aria-label="Viral Hits"></div>';
  var feed=root.querySelector('.vf-feed'),sndb=root.querySelector('.vf-snd'),djl=root.querySelector('.vf-djl'),djb=root.querySelector('.vf-dj');
  var crate=root.querySelector('.vf-crate'),crg=root.querySelector('.vf-crg');
  /* ---------- Themes (Dan Dec 3 08:47): crystal heart -> every palette + nation theme. Stored on this device. ---------- */
  var TH=[['auto','Ibiza','#ff3b6b','#ff9a3c'],['purple','Purple','#8b3dff','#d946ef'],['rose','Rose','#ff6fa8','#ffb3cf'],['love','Love','#e0144c','#ff4d79'],['red','Red','#ff1f1f','#ff7a1a'],
    ['ocean','Ocean','#1e90ff','#00d4e8'],['green','Green','#16e07a','#b6ff3b'],['black','Black','#ffffff','#b8b8b8'],['white','White','#7c3aed','#e0337a']];
  var NAT=[['us','USA',['#3b74ff','#ff2d55','#ffffff']],['ng','Naija',['#00b35c','#ffffff','#00b35c']],['gh','Ghana',['#ce1126','#fcd116','#006b3f']],['za','South Africa',['#00a86b','#ffb612','#de3831']],
    ['jm','Jamaica',['#00b347','#ffd500','#000000']],['ke','Kenya',['#1fc24a','#ff2e45','#000000']],['et','Ethiopia',['#0aa84f','#ffd60a','#ff4b4b']],['cd','Congo',['#1a8cff','#ffd83a','#ff3b3b']],
    ['br','Brazil',['#00b347','#ffdf00','#4d7bff']],['mx','Mexico',['#00a86b','#ffffff','#ff2b45']],['pr','Puerto Rico',['#ff2b55','#ffffff','#2f6bff']],['co','Colombia',['#fcd116','#003893','#ce1126']],
    ['jp','Japan',['#ff2f55','#ffffff','#ff9fb6']],['kr','Korea',['#ff3b55','#3b7bff','#ffffff']],['in','India',['#ff9933','#ffffff','#19b84a']],['gb','UK',['#012169','#ffffff','#c8102e']]];
  function flagU(c){return 'https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/'+c+'.svg'}
  var thb=root.querySelector('.vf-thb'),ths=root.querySelector('.vf-ths'),thw=root.querySelector('.vf-thw'),thf=thb.querySelector('.vf-thf');
  function thGet(){var k='';try{k=localStorage.getItem('ibz.vf.th')||'';if(!k){var a=localStorage.getItem('ibzTheme')||'';try{a=JSON.parse(a)}catch(_){}if(TH.some(function(t){return t[0]===a}))k=a}}catch(_){}return k||'auto'}
  function thSet(k,save){
    var t=TH.find(function(x){return x[0]===k}),n=!t&&/^nat-/.test(k)?NAT.find(function(x){return'nat-'+x[0]===k}):null;if(!t&&!n){k='auto';t=TH[0]}
    root.dataset.th=k;var a=t?t[2]:n[2][0],b=t?t[3]:(n[2][1]==='#ffffff'?n[2][2]:n[2][1]);
    if(n&&a==='#ffffff')a=n[2][1];root.style.setProperty('--acc',a);root.style.setProperty('--acc2',b);
    var sc=n?n[2].filter(function(c){return!/^#(f{6}|0{6})$/i.test(c)}):[];root.style.setProperty('--thwash',n?'linear-gradient(160deg,'+sc[0]+' 10%,'+(sc[1]||sc[0])+' 90%)':'');
    var fl=thw.querySelector('.vf-thfl');fl.style.backgroundImage=n?'url('+flagU(n[0])+')':'';
    thf.hidden=!n;thf.style.backgroundImage=n?'url('+flagU(n[0])+')':'';
    ths.querySelectorAll('.vf-tho').forEach(function(o){o.classList.toggle('on',o.dataset.k===k)});
    if(save){try{localStorage.setItem('ibz.vf.th',k)}catch(_){}}
  }
  function thOpen(){if(!ths.firstChild){
      ths.innerHTML='<h3>Themes<button type="button" class="vf-thx" aria-label="Close">×</button></h3><div class="vf-thg">'+TH.map(function(t){return'<button type="button" class="vf-tho" data-k="'+t[0]+'"><i style="background:linear-gradient(135deg,'+t[2]+','+t[3]+')"></i><span>'+t[1]+'</span></button>'}).join('')+
        '</div><h4>Nations</h4><div class="vf-thg">'+NAT.map(function(n){return'<button type="button" class="vf-tho" data-k="nat-'+n[0]+'"><i class="fl" style="background-image:url('+flagU(n[0])+')"></i><span>'+n[1]+'</span></button>'}).join('')+'</div>';
      ths.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('.vf-thx'))return thClose();var o=e.target.closest('.vf-tho');if(!o)return;thSet(o.dataset.k,1);
        var r=o.getBoundingClientRect(),rr=root.getBoundingClientRect(),bl=D.createElement('i');bl.className='vf-thbl';bl.style.left=(r.left-rr.left+r.width/2)+'px';bl.style.top=(r.top-rr.top+r.height/2)+'px';root.appendChild(bl);setTimeout(function(){bl.remove()},950)});
      thSet(root.dataset.th||'auto')}
    ths.classList.add('open')}
  function thClose(){ths.classList.remove('open')}
  thb.addEventListener('click',function(e){e.stopPropagation();if(ths.classList.contains('open'))thClose();else thOpen()});
  D.addEventListener('pointerdown',function(e){if(ths.classList.contains('open')&&!e.target.closest('.vf-ths,.vf-thb'))thClose()},true);
  addEventListener('keydown',function(e){if(e.key==='Escape')thClose()});
  thSet(thGet());
  /* the site-wide crystal heart (when it is on the page) takes over the button; this stays the picker */
  function thOwn(){var g=D.querySelector('[data-ibz-heart],#ibz-heart,#ibz-th');thb.hidden=!!g}thOwn();setTimeout(thOwn,1500);setTimeout(thOwn,5000);
  window.IbizaViralTheme={open:thOpen,close:thClose,set:function(k){thSet(k,1)},get:function(){return root.dataset.th},list:function(){return TH.map(function(t){return t[0]}).concat(NAT.map(function(n){return'nat-'+n[0]}))}};

  var items=[],cards=[],cur=-1,armed=false,raf=0,saveData=!!(navigator.connection&&navigator.connection.saveData);

  function cardHTML(it){
    var vid=it.type==='video',m;
    if(vid)m='<i class="vf-bg" style="background-image:url(\''+esc(it.img)+'\')"></i><video class="vf-v" playsinline webkit-playsinline muted preload="none" poster="'+esc(it.img)+'"></video>';
    else{
      var cA=it.img||'',cB=it.img2||it.img||'',U=function(u){return u?'background-image:url(\''+esc(u)+'\')':''};
      m='<div class="vf-aud" style="--h:'+((it.rank*47)%360)+'"><i class="vf-abg" style="'+U(cA)+'"></i><i class="vf-abg b" style="'+U(cB)+'"></i><span class="vf-ac"><span class="vf-rec"><b class="vf-disc"><i style="'+U(cB)+'"></i></b><i class="vf-sleeve" style="'+U(cA)+'"></i></span><span class="vf-type"><b>'+esc(it.va||it.artists)+'</b><i>×</i><b>'+esc(it.ba||'')+'</b></span></span><span class="vf-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div><audio class="vf-v" preload="none"></audio>';
    }
    return '<div class="vf-stage">'+m+'<span class="vf-pp" aria-hidden="true">'+ICP+'</span></div>'+
      '<div class="vf-rail"><span class="vf-rb"><button type="button" class="vf-like" aria-label="Like" data-vc-like="'+esc(it.slug)+'">'+IHE+'</button><em class="vf-n" data-vc-s="'+esc(it.slug)+'" data-vc-k="l"></em></span><span class="vf-rb"><button type="button" class="vf-cmt" aria-label="Comments">'+ICM+'</button><em class="vf-n" data-vc-s="'+esc(it.slug)+'" data-vc-k="c"></em></span><button type="button" class="vf-shr" aria-label="Share">'+ISH+'</button>'+(it.full?'<a class="vf-full" href="/viral/'+esc(it.slug)+'" aria-label="Full video">'+IFV+'</a>':'')+'</div>'+
      '<div class="vf-meta"><span class="vf-k">IBIZA'+(vid?'':' · Audio')+(it.explicit?' <em>E</em>':'')+'</span><h2>'+esc(it.artists)+'</h2><p>'+esc(it.title)+'</p><a class="vf-more" href="/viral/'+esc(it.slug)+'">'+(it.full?'Watch the full video':'Open')+'</a><span class="vf-next"></span></div>'+
      '<div class="vf-prog"><i></i></div>';
  }
  function add(list){
    list.forEach(function(it){
      var c=D.createElement('article');c.className='vf-card '+(it.type==='video'?'is-v':'is-a');c.dataset.slug=it.slug;c.innerHTML=cardHTML(it);
      c._it=it;c._m=c.querySelector('.vf-v');feed.appendChild(c);cards.push(c);wire(c);if(io)io.observe(c);
    });
  }
  function load(c){var m=c._m;if(m&&!m.getAttribute('src')){m.src=c._it.src;m.preload='auto'}}
  function unload(c){var m=c._m;if(m&&m.getAttribute('src')&&m.paused){m.removeAttribute('src');try{m.load()}catch(_){}}}
  function play(c){var m=c._m;if(!m)return;load(c);if(m.tagName==='VIDEO')m.muted=!armed;if(m.tagName==='AUDIO'&&!armed){c.classList.add('wait');return}
    c.classList.remove('wait');if(armed&&c._fadeIn!==0){try{m.volume=0}catch(_){}ramp(m,1,900)}var p=m.play();if(p&&p.catch)p.catch(function(){c.classList.add('wait')})}
  var armedAt=0;function arm(){if(armed)return;armed=true;armedAt=Date.now();root.classList.add('armed');if(mx){mxSound();return}var c=cards[cur];if(c){if(c._m.tagName==='VIDEO')c._m.muted=false;play(c)}}

  /* ---------- IBIZA DJ: the host of the 24/7 party (text only, never blocks the video) ---------- */
  var played=0,djT=0,LINES={
    open:['The party never stops. Here we go.','IBIZA DJ on the decks. Tonight starts now.','Fresh set, just for you. Let\'s go.'],
    v2v:['Straight into {a}.','Keep it moving: {a}.','No breaks tonight. {a}.','Watch this switch. {a}.'],
    a2v:['Eyes up, {a} on screen.','Back to the visuals: {a}.'],
    v2a:['Close your eyes for this one: {a}.','Pure sound: {a}.'],
    fresh:['Brand new drop: {a}.','Just landed on IBIZA: {a}.'],
    fav:['You loved this one. {a} again.','Back by demand: {a}.'],
    pick:['You picked it. {a}, coming up.','Request in. {a}.'],
    run:['{n} hits deep and still going.','{n} straight. Who\'s leaving? Nobody.']};
  function pickL(k,it){var a=LINES[k],t=a[Math.floor(Math.random()*a.length)];return t.replace('{a}',it?it.artists:'').replace('{n}',played)}
  function say(t){djl.textContent=t;djb.classList.remove('talk');void djb.offsetWidth;djb.classList.add('talk');clearTimeout(djT);djT=setTimeout(function(){djb.classList.remove('talk');djl.textContent=played?'Live · '+played+' played':'Live'},4200)}
  function host(c,prev){
    var it=c._it,g=st.s[it.slug];
    if(!prev)return say(pickL('open'));
    if(c._req){c._req=0;return say(pickL('pick',it))}
    if(played&&played%6===0)return say(pickL('run'));
    if(g&&g.l)return say(pickL('fav',it));
    if(it.added&&Date.now()-Date.parse(it.added)<2*864e5&&Math.random()<.6)return say(pickL('fresh',it));
    var pv=prev._it.type==='video',cv=it.type==='video';
    say(pickL(pv&&cv?'v2v':pv?'v2a':cv?'a2v':'v2v',it));
  }
  /* smooth DJ transitions: fade the outgoing track, fade the next one in */
  function ramp(m,to,ms,done){if(!m)return;var from=m.volume,t0=performance.now();(function f(t){var k=Math.min(1,(t-t0)/ms);try{m.volume=Math.max(0,Math.min(1,from+(to-from)*k))}catch(_){}if(k<1)requestAnimationFrame(f);else if(done)done()})(t0)}
  /* lock screen / headphone controls */
  function media(it){var ms=navigator.mediaSession;if(!ms||!it)return;try{ms.metadata=new MediaMetadata({title:it.title,artist:it.artists,album:'IBIZA Viral Hits',artwork:it.img&&it.img.charAt(0)==='/'?[{src:it.img,sizes:it.type==='video'?'720x1280':'1000x1000',type:/\.svg$/.test(it.img)?'image/svg+xml':'image/jpeg'}]:[]})}catch(_){}}
  if(navigator.mediaSession)try{navigator.mediaSession.setActionHandler('nexttrack',function(){go(cur+1)});navigator.mediaSession.setActionHandler('previoustrack',function(){go(cur-1)})}catch(_){}
  /* the Crate: every hit, in the DJ's order */
  function crateOpen(){
    var seen={},list=[];cards.slice(cur).concat(items).forEach(function(c){var it=c._it||c;if(!seen[it.slug]){seen[it.slug]=1;list.push(it)}});
    crg.innerHTML=list.map(function(it,i){var pic=it.img?'<i style="background-image:url(\''+esc(it.img)+'\')"></i>':'<i class="np" style="--h:'+((it.rank*47)%360)+'">'+esc(it.va||it.artists)+'</i>';
      return '<button type="button" class="vf-cri'+(it.type==='video'?' v':'')+'" data-s="'+esc(it.slug)+'">'+pic+(i===0?'<em>Now</em>':i<4?'<em class="nx">Up next</em>':'')+'<b>'+esc(it.artists)+'</b><span>'+esc(it.title)+'</span></button>'}).join('');
    crate.hidden=false;requestAnimationFrame(function(){crate.classList.add('open')});
  }
  function crateClose(){crate.classList.remove('open');setTimeout(function(){crate.hidden=true},300)}
  root.querySelector('.vf-crb').addEventListener('click',function(e){e.stopPropagation();arm();if(crate.hidden)crateOpen();else crateClose()});
  root.querySelector('.vf-crx').addEventListener('click',crateClose);
  crg.addEventListener('click',function(e){var b=e.target.closest('.vf-cri');if(!b)return;arm();var it=items.find(function(x){return x.slug===b.dataset.s});crateClose();if(!it)return;
    if(cards[cur]&&cards[cur]._it.slug===it.slug)return;
    var c=D.createElement('article');c.className='vf-card '+(it.type==='video'?'is-v':'is-a');c.dataset.slug=it.slug;c.innerHTML=cardHTML(it);c._it=it;c._m=c.querySelector('.vf-v');c._req=1;
    var at=cards[cur+1]||null;feed.insertBefore(c,at);cards.splice(cur+1,0,c);wire(c);if(io)io.observe(c);load(c);setTimeout(function(){go(cur+1)},60)});
  root.querySelectorAll('.vf-nav button').forEach(function(b){b.addEventListener('click',function(){arm();go(cur+(+b.dataset.d))})});

  /* ---------- IBIZA DJ opening megamix (Dec 3): ~25 s: 5 hits x ~5 s at their best part (Dan Dec 7; was 8 s), whole bars, music videos first, new order every visit ---------- */
  var mx=null,mxEl=root.querySelector('.vf-mx'),decks=[].slice.call(root.querySelectorAll('.vf-mxd')),mxc=root.querySelector('.vf-mxc'),mxbar=root.querySelector('.vf-mxbar');
  var mxT=mxEl.querySelector('.vf-mxt'),mxA=mxT.querySelector('.vf-mxa'),mxS=mxT.querySelector('.vf-mxn'),mxN=mxT.querySelector('em');
  function segLen(it,k){var b=it.bpm||118,spb=60/b,bars=Math.max(2,Math.round(5/(4*spb)));return bars*4*spb} // ~5 s per hit, whole 4-beat bars (Dan Dec 7: '5 seconds')
  function mxAt(it){var L=segLen(it),d=+it.dur||0,h=+it.hk||0;return d?Math.max(0,Math.min(h,d-L-.3)):h} // never run off the end of a short clip
  function mxPick(land){
    var last=st.mx||[],pool=order(items).filter(function(x){return x.hk!=null&&x!==land}).slice(0,16);
    for(var i=pool.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=pool[i];pool[i]=pool[j];pool[j]=t}
    pool.sort(function(a,b){return(last.indexOf(a.slug)>-1&&last.indexOf(a.slug)<3)-(last.indexOf(b.slug)>-1&&last.indexOf(b.slug)<3)}); // last visit's openers go to the back
    pool=pool.filter(function(x){return x.type==='video'}).concat(pool.filter(function(x){return x.type!=='video'})); // music videos first, audio only fills gaps
    var seq=[],tot=0;
    while(pool.length&&seq.length<5){var k=0;for(var q=0;q<pool.length;q++){if(!seq.length||!share(pool[q],seq[seq.length-1])){k=q;break}}var it=pool.splice(k,1)[0];seq.push(it);tot+=segLen(it,seq.length-1)}
    return seq;
  }
  function mxPrep(d,it){d._it=it;d._ok=0;d.muted=true;d.src=it.src;d.preload='auto';
    var set=function(){try{d.currentTime=mxAt(it)}catch(_){}};var ok=function(){d._ok=1};
    d.addEventListener('loadedmetadata',set,{once:true});d.addEventListener('seeked',ok,{once:true});try{d.load()}catch(_){}}
  function mxSound(){if(!mx)return;var d=decks[mx.k%3];decks.forEach(function(x){if(x===d)return;try{var w=x.paused,p;x.muted=false;if(w){p=x.play();x.pause();if(p&&p.catch)p.catch(function(){})}}catch(_){}}); // iPhone: unlock every deck inside the tap, or the next clips stay silent
    if(d){d.muted=false;try{d.volume=1}catch(_){}}say('Sound on. Keep up!')}
  function mxVis(it,k){
    mxEl.classList.toggle('aud',it.type!=='video');
    if(it.type!=='video'){var U=function(u){return u?'background-image:url(\''+esc(u)+'\')':''},cA=it.img||'',cB=it.img2||cA;
      mxc.innerHTML='<div class="vf-aud" style="--h:'+((it.rank*47)%360)+'"><i class="vf-abg" style="'+U(cA)+'"></i><span class="vf-ac"><span class="vf-rec"><b class="vf-disc"><i style="'+U(cB)+'"></i></b><i class="vf-sleeve" style="'+U(cA)+'"></i></span></span></div>'}
    mxA.textContent=it.artists;mxS.textContent=it.title;mxN.textContent=(k+1)+'/'+mx.seq.length;
    mxEl.classList.remove('cut');void mxEl.offsetWidth;mxEl.classList.add('cut');
    [].forEach.call(mxbar.children,function(b,i){b.className=i<k?'d':i===k?'on':''});
    var on=mxbar.children[k];if(on)on.style.setProperty('--t',segLen(it,k).toFixed(2)+'s');
  }
  function mxStep(){
    if(!mx)return;var k=++mx.k;if(k>=mx.seq.length)return mxEnd();
    var it=mx.seq[k],d=decks[k%3],o=decks[(k+2)%3],nx=mx.seq[k+1];
    var go2=function(){if(!mx)return;
      decks.forEach(function(x){x.classList.toggle('live',x===d)});
      d.muted=!armed;try{d.volume=armed?0:1}catch(_){}var p=d.play();if(p&&p.catch)p.catch(function(){if(!mx)return;d.muted=true;var q=d.play();if(q&&q.catch)q.catch(function(){})}); // blocked with sound? keep the picture movingif(armed)ramp(d,1,140);
      if(o&&!o.paused){ramp(o,0,180,function(){o.pause()})}
      mxVis(it,k);media(it);if(it.type==='video')ambSet(mxEl,mxEl.firstChild,d);else{var ci=coverImg(it);if(ci)ambSet(mxEl,mxEl.firstChild,ci)}
      if(nx)setTimeout(function(){if(mx)mxPrep(decks[(k+1)%3],nx)},250);
      mx.t=setTimeout(mxStep,segLen(it,k)*1000);
    };
    if(d._ok||d.readyState>=3)go2();else{var w=0,iv=setInterval(function(){w+=100;if(d._ok||d.readyState>=3||w>=900){clearInterval(iv);go2()}},100)}
  }
  function mxEnd(skip){
    if(!mx)return;clearTimeout(mx.t);var seq=mx.seq;mx=null;
    st.mx=seq.slice(0,3).map(function(x){return x.slug});save();
    decks.forEach(function(d){if(!d.paused)ramp(d,0,500,function(){d.pause();d.removeAttribute('src');try{d.load()}catch(_){}});else{d.removeAttribute('src')}});
    mxEl.classList.add('out');setTimeout(function(){mxEl.hidden=true;mxEl.classList.remove('out');mxc.innerHTML=''},650);
    root.classList.remove('mxon');
    ambFor(cards[cur]);
    var c=cards[cur];if(c){try{c._m.currentTime=0}catch(_){}play(c);setTimeout(function(){say(skip?'Straight in: '+c._it.artists+'.':'That\'s the menu. Now the full thing: '+c._it.artists+'.')},300)}
  }
  function mxStart(){
    var land=cards[0]&&cards[0]._it,seq=mxPick(land);if(seq.length<4)return;
    mx={seq:seq,k:-1,t:0};wvOff();var c0=cards[cur];if(c0&&c0._m&&!c0._m.paused)c0._m.pause();mxbar.innerHTML=seq.map(function(){return'<i></i>'}).join('');
    mxEl.hidden=false;root.classList.add('mxon');djl.textContent='Opening megamix · '+seq.length+' hits, '+Math.round(seq.reduce(function(a,x,i){return a+segLen(x,i)},0))+' seconds';
    mxPrep(decks[0],seq[0]);setTimeout(function(){if(mx)mxPrep(decks[1],seq[1])},150);
    var w=0,iv=setInterval(function(){w+=100;if(!mx){clearInterval(iv);return}if(decks[0]._ok||decks[0].readyState>=3||w>=1200){clearInterval(iv);mxStep()}},100);
  }
  mxEl.querySelector('.vf-mxskip').addEventListener('click',function(e){e.stopPropagation();arm();mxEnd(1)});
  (function(){var y0=null;mxEl.addEventListener('pointerdown',function(e){y0=e.clientY});mxEl.addEventListener('pointerup',function(e){if(y0!=null&&y0-e.clientY>60){arm();mxEnd(1)}y0=null});
    mxEl.addEventListener('wheel',function(e){if(e.deltaY>30){arm();mxEnd(1)}},{passive:true})})();

  /* ---------- desktop cinema backdrop (Dec 3): the SAME video fills the whole screen behind the phone column.
     Drawn from the playing video into a tiny canvas (~12 fps) and blurred by the GPU: no second download, no second decode, in sync by design. ---------- */
  var WIDE=window.matchMedia?matchMedia('(min-width:721px)'):{matches:false},amb=null,ambX=null,ambSrc=null,ambLast=0,ambRaf=0,ambImg={};
  function ambDraw(){var s=ambSrc;if(!s||!ambX)return;var w=s.videoWidth||s.naturalWidth,h=s.videoHeight||s.naturalHeight;if(!w||!h)return;
    var cw=amb.width,ch=amb.height,r=cw/ch,sw=w,sh=w/r;if(sh>h){sh=h;sw=h*r}try{ambX.drawImage(s,(w-sw)/2,(h-sh)/2,sw,sh,0,0,cw,ch);amb.classList.add('on')}catch(_){}}
  function ambLoop(t){ambRaf=0;if(!ambSrc||D.hidden)return;if((!t||t-ambLast>80)&&!(ambSrc.paused&&ambLast)){ambLast=t||1;ambDraw()}if(ambSrc.tagName==='VIDEO')ambRaf=requestAnimationFrame(ambLoop)}
  function ambSet(host,before,src){
    if(!WIDE.matches||saveData||!host)return ambOff();
    if(!amb){amb=D.createElement('canvas');amb.className='vf-amb';amb.width=64;amb.height=36;amb.setAttribute('aria-hidden','true');ambX=amb.getContext('2d',{alpha:false})}
    if(amb.parentNode!==host||amb.nextSibling!==before){amb.classList.remove('on');host.insertBefore(amb,before||host.firstChild)}
    ambSrc=src;cancelAnimationFrame(ambRaf);
    if(src.tagName==='IMG'){if(src.complete)ambDraw();else src.onload=ambDraw}else{if(src.readyState>=2)ambDraw();ambRaf=requestAnimationFrame(ambLoop)}
  }
  function ambOff(){ambSrc=null;cancelAnimationFrame(ambRaf);if(amb)amb.classList.remove('on')}
  /* Dec 3 v20 (Dan 11:07 "why is the background blurry... it should be the video clear 4K"): music videos get a CLEAR backdrop video,
     a second muted <video> kept in sync with the one playing. 16:9 textless cut of the same edit when viral.json has one (wide), the 4K tier only
     on big screens with fast connections (wide2), else the clip itself. Audio covers and the megamix keep the soft canvas. ?bk=0 = old blur. */
  var wv=null,wvw=null,wvOn=!/[?&]bk=0/.test(location.search);
  function big4k(){try{var c=navigator.connection||{},px=Math.max(screen.width,screen.height)*(devicePixelRatio||1);return px>=2560&&!c.saveData&&(!c.effectiveType||c.effectiveType==='4g')&&(!c.downlink||c.downlink>=15)&&(navigator.hardwareConcurrency||4)>=8}catch(_){return false}}
  function wvOff(){if(!wv)return;wvw.classList.remove('on');wv._f=null;try{wv.pause()}catch(_){}}
  function wvFor(c){
    var fg=c._m,it=c._it,lite=D.documentElement.classList.contains('ibz-lite')||D.documentElement.classList.contains('lite');
    if(!wvOn||!WIDE.matches||saveData||lite||fg.tagName!=='VIDEO')return false;
    if(!wv){wvw=D.createElement('div');wvw.className='vf-wvw';wvw.setAttribute('aria-hidden','true');wv=D.createElement('video');wv.className='vf-wv';wv.muted=true;wv.defaultMuted=true;wv.playsInline=true;wv.setAttribute('playsinline','');wv.setAttribute('webkit-playsinline','');wv.preload='auto';wv.disablePictureInPicture=true;wvw.appendChild(wv);
      wv.addEventListener('playing',function(){if(wv._f)wvw.classList.add('on')})}
    var st0=c.querySelector('.vf-stage');if(wvw.parentNode!==st0||wvw.nextSibling!==fg){wvw.classList.remove('on');st0.insertBefore(wvw,fg)}
    var u=(it.wide2&&big4k()&&it.wide2)||it.wide||fg.currentSrc||fg.src;wvw.classList.toggle('own',!(it.wide||it.wide2));
    if(wv._u!==u){wv._u=u;wvw.classList.remove('on');wv.src=u}
    wv._f=fg;wvSync(1);return true}
  function wvSync(hard){var f=wv&&wv._f;if(!f)return;if(f.paused){if(!wv.paused)wv.pause();return}
    var t=f.currentTime;if(wv.duration&&t>wv.duration-.05)t=t%wv.duration;
    if(hard||Math.abs(wv.currentTime-t)>.25){try{wv.currentTime=t+(hard?.05:.03)}catch(_){}}
    if(wv.paused){var p=wv.play();if(p&&p.catch)p.catch(function(){})}}
  setInterval(function(){if(wv&&wv._f&&!D.hidden)wvSync()},700);
  function coverImg(it){var u=it.img;if(!u)return null;if(!ambImg[u]){var im=new Image();im.decoding='async';im.src=u;ambImg[u]=im}return ambImg[u]}
  function ambFor(c){if(!c){wvOff();return ambOff()}if(wvFor(c))return ambOff();wvOff();var st0=c.querySelector('.vf-stage');
    if(c._m.tagName==='VIDEO'){ambSet(st0,c._m,c._m);c._m.addEventListener('playing',function(){if(cards[cur]===c&&!mx){ambSrc=c._m;cancelAnimationFrame(ambRaf);ambRaf=requestAnimationFrame(ambLoop)}},{once:true})}
    else{var im=coverImg(c._it);if(im)ambSet(st0,st0.firstChild,im);else ambOff()}}
  if(WIDE.addEventListener)WIDE.addEventListener('change',function(){if(!WIDE.matches){ambOff();wvOff()}else if(!mx)ambFor(cards[cur])});

  /* ---------- signals ---------- */
  var watchStart=0;
  function leave(c){
    if(!c||!c._m)return;var m=c._m,d=m.duration||c._it.dur||0;if(!d||!c._seen)return;
    var f=Math.min(1,(c._maxT||m.currentTime||0)/d),g=sig(c._it.slug);
    var sk=f<.25&&Date.now()-watchStart<9000;g.n++;g.w+=f;if(sk)g.k++;
    learn(c._it,(f-.35)*1.2-(sk?.35:0)+(c._rp?.4:0));
    st.r=[c._it.slug].concat(st.r.filter(function(s){return s!==c._it.slug})).slice(0,Math.max(3,Math.min(12,items.length-4)));save();
    ev(c._it.slug,f,sk,c._rp,c._sh,c._c);
    c._seen=0;c._maxT=0;c._rp=0;c._sh=0;c._c=0;
  }
  function activate(i){
    if(i===cur||i<0||i>=cards.length)return;
    var prev=cards[cur];if(prev){prev.classList.remove('on');leave(prev);if(prev._m&&!prev._m.paused){var pm=prev._m;ramp(pm,0,450,function(){pm.pause();try{pm.volume=1}catch(_){}})}}
    var back=cur>-1&&i<cur;var pc=cur>-1?cards[cur]:null;cur=i;var c=cards[i];if(back&&c._been){c._rp=(c._rp||0)+1;var gr=sig(c._it.slug);gr.rp=(gr.rp||0)+1;save()}c._been=1;c.classList.add('on');c._seen=1;c._maxT=0;c._fading=0;watchStart=Date.now();
    if(pc)played++;host(c,pc);media(c._it);if(i>0)root.classList.add('swiped');
    cards.forEach(function(x,j){if(j>i&&j<=i+1&&!saveData)load(x);else if(Math.abs(j-i)>3)unload(x)});
    if(mx){try{c._m.currentTime=0}catch(_){}}else if(c._m.tagName==='VIDEO'||armed){try{c._m.currentTime=0}catch(_){}play(c)}else c.classList.add('wait');if(!mx)ambFor(c);
    var nx=cards[i+1];c.querySelector('.vf-next').textContent=nx?'Next: '+nx._it.artists:'';
    if(MODE==='scroll'){try{history.replaceState(null,'','/viral/scroll?v='+c._it.slug)}catch(_){}}
    if(i>=cards.length-3)deal(4); // endless: deal a few at a time with fresh scores, so it keeps learning as you scroll
    placeDJ();
  }
  function deal(k){
    var last=cards[cards.length-1],q={};cards.slice(-6).forEach(function(x){q[x._it.slug]=1});
    var pool=items.filter(function(x){return!q[x.slug]});if(pool.length<k)pool=items.slice();
    add(order(pool,last&&last._it).slice(0,k));
  }
  /* the DJ pill sits just above the song title of the card on screen */
  function placeDJ(){var c=cards[cur];if(!c)return;var m=c.querySelector('.vf-meta');if(!m||!c.clientHeight)return;
    var b=c.clientHeight-m.offsetTop+10;if(b>40&&b<c.clientHeight-80)root.style.setProperty('--djb',Math.round(b)+'px')}
  addEventListener('resize',function(){clearTimeout(placeDJ.t);placeDJ.t=setTimeout(placeDJ,120)});
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(placeDJ);
  /* anonymous crowd signals (no ids). Never from Kids DJ or under-13 accounts; ?brain=0 off */
  function quiet(){try{if(/[?&]brain=0/.test(location.search))return true;var W=window;if(W.IbizaViralFriends&&W.IbizaViralFriends.age&&W.IbizaViralFriends.age()==='u13')return true;
    if(W.Selector&&W.Selector.S&&W.Selector.S.genre==='kids')return true;var p=JSON.parse(localStorage.getItem('sel_profile')||'"me"')||'me';
    if(p!=='me'&&Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem('sel_profileNames')||'{}')||{},p))return true;
    return /kids/.test(localStorage.getItem('sel_genre')||'')}catch(_){return false}}
  var evq=[];
  function ev(s,f,sk,rp,sh,cm){if(quiet())return;evq.push([s,Math.round(f*100)/100,sk?1:0,rp|0,sh?1:0,cm?1:0]);if(evq.length>=6)evSend()}
  function evSend(){if(!evq.length)return;var b=JSON.stringify({e:evq.splice(0,24)});try{if(!(navigator.sendBeacon&&navigator.sendBeacon('/api/vcomments?op=ev',b)))fetch('/api/vcomments?op=ev',{method:'POST',body:b,keepalive:true}).catch(function(){})}catch(_){}}
  D.addEventListener('visibilitychange',function(){if(D.hidden)evSend()});
  function go(i){var t=cards[i];if(t)feed.scrollTo({top:t.offsetTop,behavior:'smooth'})}
  function wire(c){
    var m=c._m,it=c._it;
    m.addEventListener('playing',function(){c.classList.add('playing');c.classList.remove('wait');tick()});
    m.addEventListener('pause',function(){c.classList.remove('playing')});
    m.addEventListener('timeupdate',function(){if(m.currentTime>(c._maxT||0))c._maxT=m.currentTime;var d=m.duration||it.dur;c.classList.toggle('ending',d&&d-m.currentTime<4);
      if(armed&&d&&!c._fading&&cards[cur]===c&&d-m.currentTime<1.3&&m.currentTime>3){c._fading=1;c._maxT=d;ramp(m,0,1100);go(cur+1)}});
    m.addEventListener('ended',function(){c._maxT=m.duration;if(cards[cur]===c)go(cur+1)});
    c.querySelector('.vf-stage').addEventListener('click',function(){
      var was=armed&&Date.now()-armedAt>500;arm();var i=cards.indexOf(c);if(i!==cur)return go(i);
      if(!was)return;if(m.paused)play(c);else m.pause();
    });
    var lk=c.querySelector('.vf-like');var g0=st.s[it.slug];if((g0&&g0.l)||(VC()&&VC().liked(it.slug)))lk.classList.add('on');
    lk.addEventListener('click',function(e){e.stopPropagation();var g=sig(it.slug);g.l=lk.classList.contains('on')?0:1;learn(it,g.l?1:-1);save();cards.forEach(function(x){if(x._it.slug===it.slug)x.querySelector('.vf-like').classList.toggle('on',!!g.l)});lk.classList.remove('pop');void lk.offsetWidth;lk.classList.add('pop');if(VC())VC().like(it.slug,!!g.l)});
    c.querySelector('.vf-cmt').addEventListener('click',function(e){e.stopPropagation();arm();var g=sig(it.slug);if(!g.c){g.c=1;learn(it,.6);save()}c._c=1;if(VC())VC().open(it.slug,{host:root})});
    if(VC())VC().paint(c);
    c.querySelector('.vf-shr').addEventListener('click',function(){
      var u='https://ibizadj.app/viral/'+it.slug,t=it.artists+' – '+it.title+' · IBIZA';var g=sig(it.slug);if(!g.sh){g.sh=1;learn(it,1);save()}c._sh=1;
      if(navigator.share)navigator.share({title:t,url:u}).catch(function(){});
      else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){});
    });
  }
  var tt;function toast(s){sndb.querySelector('span').textContent=s;root.classList.add('note');clearTimeout(tt);tt=setTimeout(function(){root.classList.remove('note');sndb.querySelector('span').textContent='Tap anywhere to start the party'},1500)}
  function tick(){cancelAnimationFrame(raf);(function f(){var c=cards[cur];if(!c)return;var m=c._m,b=c.querySelector('.vf-prog i');
    if(b&&m.duration)b.style.transform='scaleX('+(m.currentTime/m.duration).toFixed(4)+')';if(!m.paused)raf=requestAnimationFrame(f)})()}
  sndb.addEventListener('click',arm);
  root.addEventListener('pointerup',function(e){if(!armed&&!e.target.closest('a,.vf-crate'))arm()},true);
  /* double-tap = like, with a heart burst (TikTok habit) */
  var lastTap=0;feed.addEventListener('pointerup',function(e){var t=Date.now();if(t-lastTap<300){var c=cards[cur];if(c){var lk=c.querySelector('.vf-like');if(!lk.classList.contains('on'))lk.click();var h=D.createElement('span');h.className='vf-burst';h.innerHTML=IHE;h.style.left=e.clientX+'px';h.style.top=e.clientY+'px';root.appendChild(h);setTimeout(function(){h.remove()},900)}}lastTap=t});

  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>=.6)activate(cards.indexOf(e.target))})},{root:feed,threshold:[.6]}):null;
  addEventListener('keydown',function(e){if(root.hidden||H.classList.contains('vc-open')||(e.target&&e.target.closest&&e.target.closest('input,textarea')))return;if(mx&&(e.key==='ArrowDown'||e.key==='j'||e.key==='Escape')){e.preventDefault();arm();mxEnd(1);return}if(e.key==='ArrowDown'||e.key==='j'){e.preventDefault();arm();go(cur+1)}else if(e.key==='ArrowUp'||e.key==='k'){e.preventDefault();go(cur-1)}else if(e.key===' '){e.preventDefault();arm();var c=cards[cur];if(c){if(c._m.paused)play(c);else c._m.pause()}}});
  D.addEventListener('visibilitychange',function(){if(!D.hidden&&ambSrc&&!ambRaf&&ambSrc.tagName==='VIDEO')ambRaf=requestAnimationFrame(ambLoop);if(mx){if(D.hidden)mxEnd(1);return}var c=cards[cur];if(!c||root.hidden)return;if(D.hidden){if(!(armed&&c._m.tagName==='AUDIO'))c._m.pause()}else if(c._m.paused)play(c)});
  addEventListener('pagehide',function(){leave(cards[cur]);evSend()});

  /* Browse tab (phone /viral): hand over to the cinema page */
  root.querySelectorAll('.vf-tabs a').forEach(function(a){a.addEventListener('click',function(e){
    if(a.dataset.t==='browse'&&MODE==='home'){e.preventDefault();var c=cards[cur];if(c)c._m.pause();leave(c);root.hidden=true;H.classList.remove('vf-on');try{sessionStorage.setItem('ibz.vf.browse','1')}catch(_){}scrollTo(0,0);dispatchEvent(new Event('vf:browse'))}
    else if(a.dataset.t==='feed')e.preventDefault();
  })});
  D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-vf-open]');if(!a||MODE!=='home')return;e.preventDefault();
    try{sessionStorage.removeItem('ibz.vf.browse')}catch(_){}H.classList.add('vf-on');root.hidden=false;var c=cards[cur];if(c)play(c)});

  var statsP=fetch('/api/vcomments?op=stats').then(function(r){return r.ok?r.json():{}}).then(function(j){G=j.stats||{}}).catch(function(){});
  var countsP=new Promise(function(ok){var n=0;(function w(){if(VC())VC().counts().then(function(c){GC=c||{};ok()},ok);else if(n++<10)setTimeout(w,100);else ok()})()});
  var brainP=Promise.race([Promise.all([statsP,countsP]),new Promise(function(ok){setTimeout(ok,900)})]);
  fetch('/viral/a/feed.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){return brainP.then(function(){return d})}).then(function(d){
    items=(d.items||[]).map(function(x,i){if(x.rank==null)x.rank=i;return x});if(!items.length)return;
    var first=order(items).slice(0,6),want=(location.search.match(/[?&]v=([\w-]+)/)||[])[1];
    if(want){var w=first.findIndex(function(x){return x.slug===want});if(w>0)first.unshift(first.splice(w,1)[0]);else if(w<0){var wi=items.find(function(x){return x.slug===want});if(wi)first.unshift(wi)}}
    add(first);activate(0);
    if(!want&&!saveData&&!/[?&]mx=0/.test(location.search))mxStart();
  }).catch(function(){root.hidden=true;H.classList.remove('vf-on')});
})();
