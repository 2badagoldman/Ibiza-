/* Ibiza \u00b7 Viral Hits shelf inside Blend Studio (Dec 2 2026, Dan: "all this hits on my blend studio").
   Reads /viral/a/feed.json, so every new viral blend shows up here as soon as it's added to the Viral Hits page.
   In the page flow at the top of the Blend Studio shelf: no popups, nothing floating over the studio.
   ?viralbs=0 turns it off. */
(function(){
  'use strict';
  if(/[?&]viralbs=0/.test(location.search)||window.__ibzViralBS)return;window.__ibzViralBS=1;
  var items=null,cur=-1,box=null,med=null,raf=0;
  var ICP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  var ICS='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  var ICN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 5.5v13a1 1 0 0 0 1.5.86L16 14v4.5h2v-13h-2V10L7.5 4.64A1 1 0 0 0 6 5.5z"/></svg>';
  var ICX='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>';
  var FIRE='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.2-.6 5-2 6.6C8.6 10.2 7 12 7 14.6A5 5 0 0 0 12 20a5 5 0 0 0 5-5.2c0-2-1-3.6-2.2-4.8.1 1.6-.5 2.8-1.6 3.4.4-3.4-1.1-7.6-1.2-11.4z"/></svg>';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function load(cb){
    if(items)return cb();
    fetch('/viral/a/feed.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){items=(d.items||[]).filter(function(i){return i&&i.slug&&i.src});cb()}).catch(function(){});
  }
  function html(){
    return '<div class="vbs-hd"><span class="vbs-k">'+FIRE+'Viral Hits</span><b>The blends going round TikTok &amp; YouTube</b><a class="vbs-all" href="/viral">See all</a></div>'+
      '<div class="vbs-stage" hidden></div>'+
      '<div class="vbs-row" role="list">'+items.map(function(it,i){
        return '<button type="button" class="vbs-c" role="listitem" data-i="'+i+'" aria-label="Play '+esc(it.artists+' \u00b7 '+it.title)+'">'+
          '<i class="vbs-im" style="background-image:url(&quot;'+esc(it.img)+'&quot;)"></i><span class="vbs-ty">'+(it.type==='video'?'VIDEO':'AUDIO')+(it.explicit?' \u00b7 E':'')+'</span>'+
          '<span class="vbs-tx"><b>'+esc(it.artists)+'</b><span>'+esc(it.title)+'</span></span><span class="vbs-pl">'+ICP+'</span></button>';
      }).join('')+'</div>';
  }
  function stop(){if(med){try{med.pause()}catch(_){}}cancelAnimationFrame(raf)}
  function mark(){if(!box)return;[].forEach.call(box.querySelectorAll('.vbs-c'),function(c){c.classList.toggle('on',+c.dataset.i===cur)})}
  function ui(on){var b=box&&box.querySelector('.vbs-pp');if(b){b.innerHTML=on?ICS:ICP;b.setAttribute('aria-label',on?'Pause':'Play')}if(box)box.classList.toggle('vbs-playing',!!on)}
  function tick(){cancelAnimationFrame(raf);(function f(){var p=box&&box.querySelector('.vbs-prog i');if(p&&med&&med.duration)p.style.transform='scaleX('+(med.currentTime/med.duration).toFixed(4)+')';if(med&&!med.paused)raf=requestAnimationFrame(f)})()}
  function play(i){
    if(!items||!items.length)return;i=(i+items.length)%items.length;stop();cur=i;var it=items[i],st=box.querySelector('.vbs-stage');
    var vid=it.type==='video';
    st.innerHTML='<div class="vbs-media'+(vid?' v':' a')+'"><i class="vbs-bg" style="background-image:url(&quot;'+esc(it.img)+'&quot;)"></i>'+
      (vid?'<video playsinline webkit-playsinline preload="auto" poster="'+esc(it.img)+'"></video>'
          :'<div class="vbs-duo"><i style="background-image:url(&quot;'+esc(it.img)+'&quot;)"></i>'+(it.img2?'<i style="background-image:url(&quot;'+esc(it.img2)+'&quot;)"></i>':'')+'</div><div class="vbs-vin"><b>IBIZA</b></div><audio preload="auto"></audio>')+
      '</div><div class="vbs-info"><div class="vbs-prog"><i></i></div><span class="vbs-k2">IBIZA \u00b7 '+(vid?'Video':'Audio')+'</span><b>'+esc(it.artists)+'</b><span>'+esc(it.title)+'</span>'+
      '<div class="vbs-act"><button type="button" class="vbs-b vbs-pp" aria-label="Play">'+ICP+'</button><button type="button" class="vbs-b vbs-nx" aria-label="Next hit">'+ICN+'</button>'+
      '<a class="vbs-b vbs-op" href="/viral/'+encodeURIComponent(it.slug)+'">Open in Viral Hits</a><button type="button" class="vbs-b vbs-x" aria-label="Close player">'+ICX+'</button></div></div>';
    st.hidden=false;box.classList.add('vbs-open');
    med=st.querySelector('video,audio');med.src=it.src;
    med.addEventListener('play',function(){ui(true);tick()});
    med.addEventListener('pause',function(){ui(false)});
    med.addEventListener('ended',function(){ui(false);play(cur+1)});
    med.addEventListener('click',function(){med.paused?go():med.pause()});
    st.querySelector('.vbs-pp').addEventListener('click',function(){med.paused?go():med.pause()});
    st.querySelector('.vbs-nx').addEventListener('click',function(){play(cur+1)});
    st.querySelector('.vbs-x').addEventListener('click',close);
    mark();go();
    var c=box.querySelector('.vbs-c[data-i="'+i+'"]');if(c&&c.scrollIntoView){var row=c.parentElement;row.scrollTo({left:c.offsetLeft-row.clientWidth/2+c.clientWidth/2,behavior:'smooth'})}
  }
  function go(){if(!med)return;var p=med.play();if(p&&p.catch)p.catch(function(){ui(false)})}
  function close(){stop();med=null;cur=-1;var st=box.querySelector('.vbs-stage');st.innerHTML='';st.hidden=true;box.classList.remove('vbs-open','vbs-playing');mark()}
  function bind(el){
    el.querySelector('.vbs-row').addEventListener('click',function(e){var c=e.target.closest('.vbs-c');if(!c)return;var i=+c.dataset.i;if(i===cur&&med){med.paused?go():med.pause()}else play(i)});
    var row=el.querySelector('.vbs-row');
    row.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&row.scrollWidth>row.clientWidth+4){var max=row.scrollWidth-row.clientWidth;if((e.deltaY>0&&row.scrollLeft<max)||(e.deltaY<0&&row.scrollLeft>0)){row.scrollLeft+=e.deltaY;e.preventDefault()}}},{passive:false});
  }
  /* only one thing plays at a time: another player on the page starting pauses ours, and ours pauses theirs */
  document.addEventListener('play',function(e){
    var t=e.target;if(!t||!t.tagName)return;
    if(t===med){[].forEach.call(document.querySelectorAll('audio,video'),function(m){if(m!==med&&!m.paused){try{m.pause()}catch(_){}}})}
    else if(med&&!med.paused)med.pause();
  },true);
  document.addEventListener('visibilitychange',function(){if(document.hidden)stop()});
  function mount(){
    var bs=document.getElementById('bstudio');
    if(!bs||bs.hidden||!bs.getClientRects().length){if(med&&!med.paused)stop();return}
    var host=bs.querySelector('.bs-magic');if(!host||host.querySelector('.vbs'))return;
    load(function(){
      if(!items.length||host.querySelector('.vbs'))return;
      box=document.createElement('section');box.className='vbs';box.setAttribute('aria-label','Viral Hits');box.innerHTML=html();
      host.insertBefore(box,host.firstChild);bind(box);
    });
  }
  setInterval(mount,900);mount();
})();
