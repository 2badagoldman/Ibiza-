/* Ibiza · Viral Hits home + watch pages (Dec 2 2026, v3). Muted previews play only while on screen;
   sound only after a tap. One thing plays with sound at a time. No tracking, no popups. */
(function(){
  'use strict';
  var mq=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData=navigator.connection&&navigator.connection.saveData;
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function load(v){if(v&&!v.getAttribute('src')&&v.dataset.src){v.src=v.dataset.src}}
  function tryPlay(v){if(!v)return;var p=v.play();if(p&&p.catch)p.catch(function(){})}
  /* only one thing with sound */
  document.addEventListener('play',function(e){var t=e.target;if(!t||t.muted)return;$$('video,audio').forEach(function(m){if(m!==t&&!m.paused&&!m.muted)m.pause()})},true);

  /* ---------- hero: plays the moment you land, muted; sound after a tap ---------- */
  var hero=$('.vx-hero');
  if(hero){
    var slides=$$('.vx-hslide',hero),dotw=$('.vx-dots',hero),dots=$$('.vx-dots button',hero),cur=-1,timer=0,sound=false,HOLD=12000;
    var snd=$('.vx-snd',hero),watch=$('.vx-watchbtn',hero),h1=$('.vx-h1',hero),h2=$('.vx-h2',hero);
    var phone=matchMedia('(max-width:720px)').matches;
    function src(s,v){var want=phone?s.dataset.m:s.dataset.d;if(v.getAttribute('src')!==want){v.poster=phone?s.dataset.pm:s.dataset.pd;v.src=want}}
    function arm(){clearTimeout(timer);if(dotw)dotw.classList.toggle('held',sound);if(!sound&&slides.length>1)timer=setTimeout(function(){show(cur+1)},HOLD)}
    function show(i){
      if(!slides.length)return;i=(i+slides.length)%slides.length;
      var s=slides[i],v=$('video',s);
      if(v&&!saveData){src(s,v);v.muted=!sound;tryPlay(v)}
      slides.forEach(function(x,k){var w=$('video',x);x.classList.toggle('on',k===i);if(k!==i&&w&&!w.paused)setTimeout(function(){if(!x.classList.contains('on'))w.pause()},1200)});
      dots.forEach(function(d,k){d.classList.remove('on');if(k===i){void d.offsetWidth;d.classList.add('on')}});
      if(cur!==-1&&cur!==i&&h1){h1.textContent=s.dataset.a;h2.textContent=s.dataset.t;[h1,h2].forEach(function(e){e.style.animation='none';void e.offsetWidth;e.style.animation=''})}
      if(watch)watch.href='/viral/'+s.dataset.slug;
      cur=i;arm();
      var nx=slides[(i+1)%slides.length],nv=nx&&$('video',nx);if(nv&&nx!==s&&!saveData){nv.preload='auto';src(nx,nv)}
    }
    if(dotw)dotw.style.setProperty('--dur',HOLD/1000+'s');
    slides.forEach(function(s){var v=$('video',s);if(v)v.addEventListener('ended',function(){if(slides[cur]===s){if(slides.length<2){v.currentTime=0;tryPlay(v)}else show(cur+1)}})});
    dots.forEach(function(d,k){d.addEventListener('click',function(){show(k)})});
    if(snd)snd.addEventListener('click',function(){
      sound=!sound;var v=$('video',slides[cur]);if(v){v.muted=!sound;tryPlay(v)}
      snd.querySelector('span').textContent=sound?'Sound off':'Sound on';arm();
    });
    slides.forEach(function(s){s.addEventListener('click',function(){location.href='/viral/'+s.dataset.slug})});
    document.addEventListener('visibilitychange',function(){var v=slides[cur]&&$('video',slides[cur]);if(!v)return;if(document.hidden)v.pause();else tryPlay(v)});
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){es.forEach(function(e){var v=slides[cur]&&$('video',slides[cur]);if(!v)return;if(e.isIntersecting)tryPlay(v);else v.pause()})},{threshold:.2}).observe($('.vx-hstage',hero));
    }
    if(document.documentElement.classList.contains('vf-on'))addEventListener('vf:browse',function(){show(0)},{once:true});else show(0);
    var tb=$('.vx-top');if(tb){var onS=function(){tb.classList.toggle('solid',scrollY>40)};addEventListener('scroll',onS,{passive:true});onS()}
  }

  /* ---------- row previews: muted, only while on screen, a few at a time ---------- */
  var cards=$$('.vx-c[data-prev]');
  if(cards.length&&'IntersectionObserver' in window&&!saveData&&!mq){
    var vis=new Set(),MAX=matchMedia('(max-width:720px)').matches?3:6;
    function refresh(){
      var keep=new Set(cards.filter(function(c){return vis.has(c)}).slice(0,MAX));
      cards.forEach(function(c){
        var v=$('video',c);if(!v)return;
        if(keep.has(c)){if(v.paused){load(v);v.muted=true;v.loop=true;var st=+c.dataset.st||0;if(!v.dataset.seek){v.dataset.seek=1;v.addEventListener('loadedmetadata',function(){try{v.currentTime=Math.min(st,v.duration*.5)}catch(_){}},{once:true})}tryPlay(v);c.classList.add('live')}}
        else if(!v.paused){v.pause();c.classList.remove('live')}
      });
    }
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.intersectionRatio>=.6)vis.add(e.target);else vis.delete(e.target)});refresh()},{threshold:[0,.6,1]});
    cards.forEach(function(c){io.observe(c);var v=$('video',c);if(v)v.addEventListener('playing',function(){c.classList.add('live')})});
    $$('.vx-row').forEach(function(r){r.addEventListener('scroll',function(){clearTimeout(r._t);r._t=setTimeout(refresh,120)},{passive:true})});
  }
  /* desktop: vertical wheel scrolls a row sideways while there's room */
  $$('.vx-row').forEach(function(row){row.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;var max=row.scrollWidth-row.clientWidth;if(max<4)return;if((e.deltaY>0&&row.scrollLeft<max-1)||(e.deltaY<0&&row.scrollLeft>0)){row.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})});

  /* ---------- watch page ---------- */
  var pl=$('.vx-player');
  if(pl){
    var note=$('.vx-note');
    function start(m){
      if(!m)return;load(m);m.muted=false;var p=m.play();
      if(p&&p.catch)p.catch(function(){if(m.tagName==='VIDEO'){m.muted=true;tryPlay(m);if(note)note.style.display='inline-flex'}});
    }
    if(note)note.addEventListener('click',function(){var m=$('.vx-player:not([hidden]) video,.vx-player:not([hidden]) audio');if(m){m.muted=false;tryPlay(m)}note.style.display='none'});
    var tabs=$$('.vx-tabs button');
    function pick(kind){
      $$('.vx-player').forEach(function(x){var on=x.dataset.kind===kind;x.hidden=!on;var m=$('video,audio',x);if(!on&&m&&!m.paused)m.pause()});
      tabs.forEach(function(b){b.classList.toggle('on',b.dataset.kind===kind)});
      var x=$('.vx-player[data-kind="'+kind+'"]');start($('video,audio',x));
    }
    tabs.forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.kind)})});
    $$('.vx-player').forEach(function(x){
      var m=$('video,audio',x);if(!m)return;
      m.addEventListener('volumechange',function(){if(!m.muted&&note)note.style.display='none'});
      m.addEventListener('play',function(){x.classList.add('on')});m.addEventListener('pause',function(){x.classList.remove('on')});
      var vin=$('.vin',x);if(vin)vin.addEventListener('click',function(){load(m);m.paused?tryPlay(m):m.pause()});
    });
    var first=$('.vx-player:not([hidden])');if(first)start($('video,audio',first));
  }
  /* share */
  $$('.vx-share').forEach(function(b){b.addEventListener('click',function(){
    var u=b.dataset.url||location.href,t=b.dataset.title||document.title;
    if(navigator.share){navigator.share({title:t,url:u}).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){var s=b.querySelector('span');if(s){var o=s.textContent;s.textContent='Link copied';setTimeout(function(){s.textContent=o},1800)}})}
  })});
})();
