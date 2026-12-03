/* Ibiza · Viral Hits "For you" feed (Dec 2 2026, v1).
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
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}

  /* ---------- ranking: best first, fresh shuffle each visit, learns per device ---------- */
  function score(it,n){
    var s=3-it.rank*(2.4/Math.max(n,1));            // curated order in viral.json = best first
    if(it.type==='video')s+=.8;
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
  root.innerHTML='<div class="vf-top"><a class="vf-logo" href="/" aria-label="Ibiza home">IBIZA</a><nav class="vf-tabs"><a href="#" class="on" data-t="feed">For you</a>'+(MODE==='home'?'<a href="#" data-t="browse">Browse</a>':'<a href="/viral" data-t="browse">Browse</a>')+'</nav><button class="vf-snd" type="button" aria-label="Sound">'+ISND+'<span>Tap for sound</span></button></div><div class="vf-feed" role="feed" aria-label="Viral Hits"></div>';
  var feed=root.querySelector('.vf-feed'),sndb=root.querySelector('.vf-snd');
  var items=[],cards=[],cur=-1,armed=false,raf=0,saveData=!!(navigator.connection&&navigator.connection.saveData);

  function cardHTML(it){
    var vid=it.type==='video',m;
    if(vid)m='<i class="vf-bg" style="background-image:url(\''+esc(it.img)+'\')"></i><video class="vf-v" playsinline webkit-playsinline muted preload="none" poster="'+esc(it.img)+'"></video>';
    else{
      var ph=(it.img?'<i style="background-image:url(\''+esc(it.img)+'\')"></i>':'')+(it.img2?'<i style="background-image:url(\''+esc(it.img2)+'\')"></i>':'');
      m='<div class="vf-aud'+(ph?'':' nopic')+'" style="--h:'+((it.rank*47)%360)+'"><span class="vf-duo">'+ph+'</span><span class="vf-type"><b>'+esc(it.va||it.artists)+'</b><i>×</i><b>'+esc(it.ba||'')+'</b></span><span class="vf-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div><audio class="vf-v" preload="none"></audio>';
    }
    return '<div class="vf-stage">'+m+'<span class="vf-pp" aria-hidden="true">'+ICP+'</span></div>'+
      '<div class="vf-rail"><button type="button" class="vf-like" aria-label="Like">'+IHE+'</button><button type="button" class="vf-shr" aria-label="Share">'+ISH+'</button>'+(it.full?'<a class="vf-full" href="/viral/'+esc(it.slug)+'" aria-label="Full video">'+IFV+'</a>':'')+'</div>'+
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
    c.classList.remove('wait');var p=m.play();if(p&&p.catch)p.catch(function(){c.classList.add('wait')})}
  function arm(){if(armed)return;armed=true;root.classList.add('armed');var c=cards[cur];if(c){if(c._m.tagName==='VIDEO')c._m.muted=false;play(c)}}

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
    var prev=cards[cur];if(prev){prev.classList.remove('on');leave(prev);if(prev._m&&!prev._m.paused)prev._m.pause()}
    cur=i;var c=cards[i];c.classList.add('on');c._seen=1;c._maxT=0;watchStart=Date.now();
    cards.forEach(function(x,j){if(j>i&&j<=i+1&&!saveData)load(x);else if(Math.abs(j-i)>3)unload(x)});
    if(c._m.tagName==='VIDEO'||armed){try{c._m.currentTime=0}catch(_){}play(c)}else c.classList.add('wait');
    var nx=cards[i+1];c.querySelector('.vf-next').textContent=nx?'Next: '+nx._it.artists:'';
    if(MODE==='scroll'){try{history.replaceState(null,'','/viral/scroll?v='+c._it.slug)}catch(_){}}
    if(i>=cards.length-3)add(order(items,cards[cards.length-1]._it)); // nonstop: deal the next round
  }
  function go(i){var t=cards[i];if(t)feed.scrollTo({top:t.offsetTop,behavior:'smooth'})}
  function wire(c){
    var m=c._m,it=c._it;
    m.addEventListener('playing',function(){c.classList.add('playing');c.classList.remove('wait');tick()});
    m.addEventListener('pause',function(){c.classList.remove('playing')});
    m.addEventListener('timeupdate',function(){if(m.currentTime>(c._maxT||0))c._maxT=m.currentTime;var d=m.duration||it.dur;c.classList.toggle('ending',d&&d-m.currentTime<4)});
    m.addEventListener('ended',function(){c._maxT=m.duration;if(cards[cur]===c)go(cur+1)});
    c.querySelector('.vf-stage').addEventListener('click',function(){
      var was=armed;arm();var i=cards.indexOf(c);if(i!==cur)return go(i);
      if(!was)return;if(m.paused)play(c);else m.pause();
    });
    var lk=c.querySelector('.vf-like');var g0=st.s[it.slug];if(g0&&g0.l)lk.classList.add('on');
    lk.addEventListener('click',function(){var g=sig(it.slug);g.l=g.l?0:1;save();cards.forEach(function(x){if(x._it.slug===it.slug)x.querySelector('.vf-like').classList.toggle('on',!!g.l)});lk.classList.remove('pop');void lk.offsetWidth;lk.classList.add('pop')});
    c.querySelector('.vf-shr').addEventListener('click',function(){
      var u='https://ibizadj.app/viral/'+it.slug,t=it.artists+' – '+it.title+' · IBIZA';
      if(navigator.share)navigator.share({title:t,url:u}).catch(function(){});
      else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){});
    });
  }
  var tt;function toast(s){sndb.querySelector('span').textContent=s;root.classList.add('note');clearTimeout(tt);tt=setTimeout(function(){root.classList.remove('note');sndb.querySelector('span').textContent='Tap for sound'},1500)}
  function tick(){cancelAnimationFrame(raf);(function f(){var c=cards[cur];if(!c)return;var m=c._m,b=c.querySelector('.vf-prog i');
    if(b&&m.duration)b.style.transform='scaleX('+(m.currentTime/m.duration).toFixed(4)+')';if(!m.paused)raf=requestAnimationFrame(f)})()}
  sndb.addEventListener('click',arm);

  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>=.6)activate(cards.indexOf(e.target))})},{root:feed,threshold:[.6]}):null;
  addEventListener('keydown',function(e){if(root.hidden)return;if(e.key==='ArrowDown'||e.key==='j'){e.preventDefault();arm();go(cur+1)}else if(e.key==='ArrowUp'||e.key==='k'){e.preventDefault();go(cur-1)}else if(e.key===' '){e.preventDefault();arm();var c=cards[cur];if(c){if(c._m.paused)play(c);else c._m.pause()}}});
  D.addEventListener('visibilitychange',function(){var c=cards[cur];if(!c||root.hidden)return;if(D.hidden)c._m.pause();else play(c)});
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
  }).catch(function(){root.hidden=true;H.classList.remove('vf-on')});
})();
