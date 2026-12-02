/* Ibiza · Viral Hits feed player (Dec 2 2026). One card on screen at a time, swipe/scroll to the next,
   it plays with sound after the first tap and rolls on to the next hit when one ends. No tracking. */
(function(){
  'use strict';
  var H=document.documentElement,feed=document.getElementById('vh-feed');if(!feed)return;
  var cards=[].slice.call(feed.querySelectorAll('.vh-card[data-slug]'));
  var armed=false,cur=-1,raf=0;
  var ICP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  var ICS='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  function media(c){return c&&c.querySelector('video,audio')}
  function load(c){var m=media(c);if(m&&!m.getAttribute('src')&&m.dataset.src){m.src=m.dataset.src;m.preload='auto'}}
  function unload(c){var m=media(c);if(m&&m.getAttribute('src')&&m.paused){m.removeAttribute('src');try{m.load()}catch(_){}}}
  function setUI(c,on){c.classList.toggle('playing',on);var b=c.querySelector('.vh-b.pp');if(b){b.innerHTML=on?ICS:ICP;b.setAttribute('aria-label',on?'Pause':'Play')}}
  function play(c){
    var m=media(c);if(!m)return;load(c);
    m.muted=!armed&&m.tagName==='VIDEO';
    var p=m.play();if(p&&p.catch)p.catch(function(){setUI(c,false)});
  }
  function pauseAll(except){cards.forEach(function(c){if(c===except)return;var m=media(c);if(m&&!m.paused)m.pause()})}
  function activate(i){
    if(i===cur||i<0||i>=cards.length)return;cur=i;var c=cards[i];
    pauseAll(c);
    cards.forEach(function(x,j){if(Math.abs(j-i)<=1)load(x);else if(Math.abs(j-i)>3)unload(x)});
    if(armed||media(c).tagName==='VIDEO')play(c);
    var s=c.dataset.slug;
    try{var q=new URLSearchParams(location.search);q.delete('v');q=q.toString();history.replaceState(null,'','/viral/'+s+(q?'?'+q:''))}catch(_){}
    document.querySelectorAll('.vh-list a').forEach(function(a){a.classList.toggle('on',a.dataset.slug===s)});
    var on=document.querySelector('.vh-list a.on');if(on&&on.scrollIntoView&&on.parentElement.offsetParent)on.scrollIntoView({block:'nearest'});
  }
  function go(i,smooth){
    var t=i>=cards.length?feed.querySelector('.vh-end'):cards[Math.max(0,i)];if(!t)return;
    feed.scrollTo({top:t.offsetTop,behavior:smooth===false?'auto':'smooth'});
  }
  function arm(){if(armed)return;armed=true;H.classList.add('vh-armed');var c=cards[cur];var m=media(c);if(m&&m.tagName==='VIDEO')m.muted=false}
  cards.forEach(function(c,i){
    var m=media(c);
    m.addEventListener('play',function(){setUI(c,true);tick()});
    m.addEventListener('pause',function(){setUI(c,false)});
    m.addEventListener('ended',function(){setUI(c,false);if(i===cur)go(i+1)});
    m.addEventListener('volumechange',function(){if(!m.muted)arm()});
    c.querySelector('.vh-stage').addEventListener('click',function(){
      var wasArmed=armed;arm();
      if(i!==cur){activate(i);return}
      if(m.paused){play(c)}else if(!wasArmed&&m.tagName==='VIDEO'){m.muted=false}else m.pause();
    });
    var pp=c.querySelector('.vh-b.pp');if(pp)pp.addEventListener('click',function(){arm();if(i!==cur)activate(i);if(m.paused)play(c);else m.pause()});
    var sh=c.querySelector('.vh-b.share');if(sh)sh.addEventListener('click',function(){share(c,sh)});
  });
  function share(c,btn){
    var u='https://ibizadj.app/viral/'+c.dataset.slug,t=c.dataset.title+' (AI Blend) · Ibiza';
    if(navigator.share){navigator.share({title:t,text:t,url:u}).catch(function(){});return}
    var done=function(){var o=btn.innerHTML;btn.textContent='Link copied';setTimeout(function(){btn.innerHTML=o},1600)};
    var fb=function(){var x=document.createElement('textarea');x.value=u;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();try{document.execCommand('copy');done()}catch(_){}x.remove()};
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,fb);else fb();
  }
  function tick(){
    cancelAnimationFrame(raf);
    (function f(){var c=cards[cur];if(!c)return;var m=media(c),b=c.querySelector('.vh-prog i');
      if(b&&m&&m.duration)b.style.transform='scaleX('+(m.currentTime/m.duration).toFixed(4)+')';
      if(m&&!m.paused)raf=requestAnimationFrame(f)})();
  }
  /* which card is on screen */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>=.6)activate(cards.indexOf(e.target))})},{root:feed,threshold:[.6]});
    cards.forEach(function(c){io.observe(c)});
    var endc=feed.querySelector('.vh-end');
    if(endc)new IntersectionObserver(function(es){if(es[0].isIntersecting){pauseAll(null);cur=-1}},{root:feed,threshold:.6}).observe(endc);
  }
  /* desktop list + keys */
  document.querySelectorAll('.vh-list a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();arm();var i=cards.findIndex(function(c){return c.dataset.slug===a.dataset.slug});go(i)})});
  addEventListener('keydown',function(e){
    if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;
    if(e.key==='ArrowDown'||e.key==='j'){e.preventDefault();arm();go(cur+1)}
    else if(e.key==='ArrowUp'||e.key==='k'){e.preventDefault();arm();go(cur-1)}
    else if(e.key===' '){e.preventDefault();arm();var c=cards[cur],m=media(c);if(m){if(m.paused)play(c);else m.pause()}}
  });
  document.addEventListener('visibilitychange',function(){if(document.hidden)pauseAll(null)});
  /* start where the link points */
  var want=(location.search.match(/[?&]v=([\w-]+)/)||[])[1]||document.body.dataset.start||'';
  var si=Math.max(0,cards.findIndex(function(c){return c.dataset.slug===want}));
  if(si>0)go(si,false);
  setTimeout(function(){if(cur<0)activate(si)},60);
})();
