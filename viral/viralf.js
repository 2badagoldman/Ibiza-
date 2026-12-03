/* Ibiza · Viral Hits "For you" feed (Dec 3 2026, v2: IBIZA DJ party mode).
   v2: every device opens /viral into the feed; the master IBIZA DJ deals the set (fresh order each visit,
   videos that hold people longest first), talks over the switches, crossfades track to track, never stops.
   The Crate (grid button) holds every hit; tap one and the DJ plays it next. Lock-screen controls via Media Session.
   Full-screen vertical feed: one hit per screen, autoplays, slides to the next when it ends, nonstop.
   Order = best hits first, shuffled every visit, tuned on this device by what the viewer watches through,
   skips, replays or likes (kept in localStorage only, nothing sent anywhere). Phones: /viral opens here
   (Browse tab = the cinema page). All devices: /viral/scroll. ?feed=0 turns the phone takeover off. */
(function(){
  'use strict';
  var D=document,H=D.documentElement,root=D.getElementById('vf');if(!root)return;
  var MODE=root.dataset.mode||'scroll';
  if(MODE==='home'&&!H.classList.contains('vf-on'))return;
  var KEY='ibz.vf.1',st={s:{},r:[]};
  try{var raw=localStorage.getItem(KEY);if(raw)st=JSON.parse(raw)||st;st.s=st.s||{};st.r=st.r||[]}catch(_){}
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
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}

  /* ---------- ranking: best first, fresh shuffle each visit, learns per device ---------- */
  function score(it,n){
    var s=3-it.rank*(2.4/Math.max(n,1));            // curated order in viral.json = best first
    if(it.type==='video')s+=1.4;                     // videos hold people longest
    if(it.added&&Date.now()-Date.parse(it.added)<3*864e5)s+=.5; // fresh drops get a spin
    var g=st.s[it.slug];
    if(g&&g.n){s+=1.6*(g.w/g.n-.5);s-=1.1*(g.k/g.n);if(g.l)s+=1.2;if(g.rp)s+=.5*Math.min(g.rp,3)}
    var ri=st.r.indexOf(it.slug);if(ri>-1)s-=1.4*(1-ri/12); // seen lately: let others through
    return s+Math.random()*1.3;                       // shuffle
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
  root.innerHTML='<div class="vf-top"><a class="vf-logo" href="/" aria-label="Ibiza home">IBIZA</a><nav class="vf-tabs"><a href="#" class="on" data-t="feed">For you</a>'+(MODE==='home'?'<a href="#" data-t="browse">Browse</a>':'<a href="/viral" data-t="browse">Browse</a>')+'</nav><button class="vf-crb" type="button" aria-label="All viral hits">'+ICR+'</button></div>'+
    '<div class="vf-dj" aria-live="polite"><span class="vf-djeq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>IBIZA DJ</b><span class="vf-djl">Warming up the party…</span></div>'+
    '<button class="vf-snd" type="button" aria-label="Sound on">'+ISND+'<span>Tap anywhere to start the party</span></button>'+
    '<div class="vf-crate" hidden><div class="vf-crh"><b>The Crate</b><span>every viral hit, in tonight\'s DJ order. Tap one and it plays next.</span><button type="button" class="vf-crx" aria-label="Close">×</button></div><div class="vf-crg"></div></div>'+
    '<div class="vf-nav"><button type="button" data-d="-1" aria-label="Previous">'+IUP+'</button><button type="button" data-d="1" aria-label="Next">'+IDN+'</button></div>'+
    '<div class="vf-mx" hidden><div class="vf-mxs"><video class="vf-mxd" playsinline webkit-playsinline muted preload="auto"></video><video class="vf-mxd" playsinline webkit-playsinline muted preload="auto"></video><video class="vf-mxd" playsinline webkit-playsinline muted preload="auto"></video><div class="vf-mxc"></div></div><div class="vf-mxbar"></div><div class="vf-mxt"><div class="vf-mxk"><span class="vf-djeq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>IBIZA DJ · Opening megamix <em></em></div><div class="vf-mxa"></div><div class="vf-mxn"></div></div><button type="button" class="vf-mxskip">Skip intro</button></div>'+
    '<div class="vf-hint" aria-hidden="true">'+IUP+'<span>Swipe up for the next hit</span></div><div class="vf-feed" role="feed" aria-label="Viral Hits"></div>';
  var feed=root.querySelector('.vf-feed'),sndb=root.querySelector('.vf-snd'),djl=root.querySelector('.vf-djl'),djb=root.querySelector('.vf-dj');
  var crate=root.querySelector('.vf-crate'),crg=root.querySelector('.vf-crg');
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

  /* ---------- IBIZA DJ opening megamix (Dec 3): ~25 s: 5 hits x ~5 s at their best part (Dan 07:32), cut on the beat, new every visit ---------- */
  var mx=null,mxEl=root.querySelector('.vf-mx'),decks=[].slice.call(root.querySelectorAll('.vf-mxd')),mxc=root.querySelector('.vf-mxc'),mxbar=root.querySelector('.vf-mxbar');
  var mxT=mxEl.querySelector('.vf-mxt'),mxA=mxT.querySelector('.vf-mxa'),mxS=mxT.querySelector('.vf-mxn'),mxN=mxT.querySelector('em');
  function segLen(it,k){var b=it.bpm||118,spb=60/b,tg=5,best=8,bd=99;[4,8,12,16].forEach(function(n){var d=Math.abs(n*spb-tg)+(n===8||n===16?0:.3);if(d<bd){bd=d;best=n}});return best*spb} // ~5 s per hit, whole bars (Dan 07:32)
  function mxPick(land){
    var last=st.mx||[],pool=order(items).filter(function(x){return x.hk!=null&&x!==land}).slice(0,16);
    for(var i=pool.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=pool[i];pool[i]=pool[j];pool[j]=t}
    pool.sort(function(a,b){return(last.indexOf(a.slug)>-1&&last.indexOf(a.slug)<3)-(last.indexOf(b.slug)>-1&&last.indexOf(b.slug)<3)}); // last visit's openers go to the back
    var fv=pool.findIndex(function(x){return x.type==='video'});if(fv>0)pool.unshift(pool.splice(fv,1)[0]); // open on pictures that move
    var seq=[],tot=0;
    while(pool.length&&seq.length<5){var k=0;for(var q=0;q<pool.length;q++){if(!seq.length||!share(pool[q],seq[seq.length-1])){k=q;break}}var it=pool.splice(k,1)[0];seq.push(it);tot+=segLen(it,seq.length-1)}
    return seq;
  }
  function mxPrep(d,it){d._it=it;d._ok=0;d.muted=true;d.src=it.src;d.preload='auto';
    var set=function(){try{d.currentTime=it.hk}catch(_){}};var ok=function(){d._ok=1};
    d.addEventListener('loadedmetadata',set,{once:true});d.addEventListener('seeked',ok,{once:true});try{d.load()}catch(_){}}
  function mxSound(){if(!mx)return;var d=decks[mx.k%3];if(d){d.muted=false;try{d.volume=1}catch(_){}}say('Sound on. Keep up!')}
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
      d.muted=!armed;try{d.volume=armed?0:1}catch(_){}var p=d.play();if(p&&p.catch)p.catch(function(){});if(armed)ramp(d,1,140);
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
    mx={seq:seq,k:-1,t:0};var c0=cards[cur];if(c0&&c0._m&&!c0._m.paused)c0._m.pause();mxbar.innerHTML=seq.map(function(){return'<i></i>'}).join('');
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
  function coverImg(it){var u=it.img;if(!u)return null;if(!ambImg[u]){var im=new Image();im.decoding='async';im.src=u;ambImg[u]=im}return ambImg[u]}
  function ambFor(c){if(!c)return ambOff();var st0=c.querySelector('.vf-stage');
    if(c._m.tagName==='VIDEO'){ambSet(st0,c._m,c._m);c._m.addEventListener('playing',function(){if(cards[cur]===c&&!mx){ambSrc=c._m;cancelAnimationFrame(ambRaf);ambRaf=requestAnimationFrame(ambLoop)}},{once:true})}
    else{var im=coverImg(c._it);if(im)ambSet(st0,st0.firstChild,im);else ambOff()}}
  if(WIDE.addEventListener)WIDE.addEventListener('change',function(){if(!WIDE.matches)ambOff();else if(!mx)ambFor(cards[cur])});

  /* ---------- signals ---------- */
  var watchStart=0;
  function leave(c){
    if(!c||!c._m)return;var m=c._m,d=m.duration||c._it.dur||0;if(!d||!c._seen)return;
    var f=Math.min(1,(c._maxT||m.currentTime||0)/d),g=sig(c._it.slug);
    g.n++;g.w+=f;if(f<.25&&Date.now()-watchStart<9000)g.k++;
    st.r=[c._it.slug].concat(st.r.filter(function(s){return s!==c._it.slug})).slice(0,12);save();
    c._seen=0;c._maxT=0;
  }
  function activate(i){
    if(i===cur||i<0||i>=cards.length)return;
    var prev=cards[cur];if(prev){prev.classList.remove('on');leave(prev);if(prev._m&&!prev._m.paused){var pm=prev._m;ramp(pm,0,450,function(){pm.pause();try{pm.volume=1}catch(_){}})}}
    var pc=cur>-1?cards[cur]:null;cur=i;var c=cards[i];c.classList.add('on');c._seen=1;c._maxT=0;c._fading=0;watchStart=Date.now();
    if(pc)played++;host(c,pc);media(c._it);if(i>0)root.classList.add('swiped');
    cards.forEach(function(x,j){if(j>i&&j<=i+1&&!saveData)load(x);else if(Math.abs(j-i)>3)unload(x)});
    if(mx){try{c._m.currentTime=0}catch(_){}}else if(c._m.tagName==='VIDEO'||armed){try{c._m.currentTime=0}catch(_){}play(c)}else c.classList.add('wait');if(!mx)ambFor(c);
    var nx=cards[i+1];c.querySelector('.vf-next').textContent=nx?'Next: '+nx._it.artists:'';
    if(MODE==='scroll'){try{history.replaceState(null,'','/viral/scroll?v='+c._it.slug)}catch(_){}}
    if(i>=cards.length-3)add(order(items,cards[cards.length-1]._it)); // nonstop: deal the next round
  }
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
    lk.addEventListener('click',function(e){e.stopPropagation();var g=sig(it.slug);g.l=lk.classList.contains('on')?0:1;save();cards.forEach(function(x){if(x._it.slug===it.slug)x.querySelector('.vf-like').classList.toggle('on',!!g.l)});lk.classList.remove('pop');void lk.offsetWidth;lk.classList.add('pop');if(VC())VC().like(it.slug,!!g.l)});
    c.querySelector('.vf-cmt').addEventListener('click',function(e){e.stopPropagation();arm();if(VC())VC().open(it.slug,{host:root})});
    if(VC())VC().paint(c);
    c.querySelector('.vf-shr').addEventListener('click',function(){
      var u='https://ibizadj.app/viral/'+it.slug,t=it.artists+' – '+it.title+' · IBIZA';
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
  addEventListener('pagehide',function(){leave(cards[cur])});

  /* Browse tab (phone /viral): hand over to the cinema page */
  root.querySelectorAll('.vf-tabs a').forEach(function(a){a.addEventListener('click',function(e){
    if(a.dataset.t==='browse'&&MODE==='home'){e.preventDefault();var c=cards[cur];if(c)c._m.pause();leave(c);root.hidden=true;H.classList.remove('vf-on');try{sessionStorage.setItem('ibz.vf.browse','1')}catch(_){}scrollTo(0,0);dispatchEvent(new Event('vf:browse'))}
    else if(a.dataset.t==='feed')e.preventDefault();
  })});
  D.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-vf-open]');if(!a||MODE!=='home')return;e.preventDefault();
    try{sessionStorage.removeItem('ibz.vf.browse')}catch(_){}H.classList.add('vf-on');root.hidden=false;var c=cards[cur];if(c)play(c)});

  fetch('/viral/a/feed.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
    items=(d.items||[]).map(function(x,i){if(x.rank==null)x.rank=i;return x});if(!items.length)return;
    var first=order(items),want=(location.search.match(/[?&]v=([\w-]+)/)||[])[1];
    if(want){var w=first.findIndex(function(x){return x.slug===want});if(w>0)first.unshift(first.splice(w,1)[0])}
    add(first);activate(0);
    if(!want&&!saveData&&!/[?&]mx=0/.test(location.search))mxStart();
  }).catch(function(){root.hidden=true;H.classList.remove('vf-on')});
})();
