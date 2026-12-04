/* Ibiza · Viral Hits entry points (Dec 2 2026): "Viral Hits" pill in the top bar (after Blend Studio / Wonder;
   shortens to an icon rather than ever overlapping), an in-flow "Viral Hits" row on the home page and a footer link.
   ?viralnav=0 turns it off. */
(function(){
  'use strict';
  if(/[?&]viralnav=0/.test(location.search)||window.__ibzViralNav)return;window.__ibzViralNav=1;
  var H=document.documentElement,home=location.pathname==='/'||/\/index\.html$/.test(location.pathname);
  var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.2-.6 5-2 6.6C8.6 10.2 7 12 7 14.6A5 5 0 0 0 12 20a5 5 0 0 0 5-5.2c0-2-1-3.6-2.2-4.8.1 1.6-.5 2.8-1.6 3.4.4-3.4-1.1-7.6-1.2-11.4z"/></svg>';
  function top(){
    if(document.querySelector('.vhn-top'))return true;
    var hd=document.querySelector('header');if(!hd)return false;
    var a=document.createElement('a');a.className='vhn-top';a.href='/viral';a.title='Viral Hits';a.setAttribute('aria-label','Viral Hits');
    a.innerHTML=ICON+'<span class="vhn-l">Viral Hits</span><span class="vhn-s">Viral</span>';
    var hl=hd.querySelector(':scope>.hleft');
    if(hl){
      var after=hd.querySelector(':scope>.bsn-top')||hd.querySelector(':scope>.wd-head');
      if(!after&&(top.n=(top.n||0)+1)<14)return false; /* wait a moment for the Blend Studio / Wonder pills */
      if(after)after.insertAdjacentElement('afterend',a);
      else{var ref=document.getElementById('fa-open')||hd.querySelector(':scope>.acct');if(ref)hd.insertBefore(a,ref);else hd.appendChild(a)}
    }else{var r=hd.querySelector('a.btn[href="/"]')||hd.lastElementChild;hd.insertBefore(a,r);a.classList.add('btn')}
    fit();return true;
  }
  function over(b){var hd=b.parentElement;if(hd.scrollWidth>hd.clientWidth+2)return true;
    var r=b.getBoundingClientRect(),p=b.previousElementSibling,n=b.nextElementSibling;
    while(p&&!p.offsetParent)p=p.previousElementSibling;while(n&&!n.offsetParent)n=n.nextElementSibling;
    return !!((p&&p.getBoundingClientRect().right>r.left+1)||(n&&n.getBoundingClientRect().left<r.right-1));}
  function fit(){
    var b=document.querySelector('.vhn-top');if(!b)return;
    H.classList.remove('vhn-mid','vhn-tight','vhn-none');
    if(!b.offsetParent)return;
    if(over(b)){H.classList.add('vhn-mid');if(over(b)){H.classList.add('vhn-tight');if(over(b))H.classList.add('vhn-none')}}
    if(!fit.ro&&window.ResizeObserver){fit.ro=new ResizeObserver(function(){clearTimeout(fit.t);fit.t=setTimeout(fit,120)});fit.ro.observe(b.parentElement)}
  }
  addEventListener('resize',function(){clearTimeout(fit.t);fit.t=setTimeout(fit,150)});
  /* home row: in the page flow, right above "Pick your DJ" */
  function row(){
    if(!home||document.getElementById('vhn-row'))return true;
    var djs=document.querySelector('section[data-view="setup"] .djs');if(!djs)return false;
    var r=document.createElement('a');r.id='vhn-row';r.href='/viral';
    r.innerHTML='<span class="vhn-k">'+ICON+'Viral Hits</span><b>The blends everyone’s hearing on TikTok</b><span class="vhn-ps"></span><span class="vhn-go">Swipe through them</span>';
    djs.parentNode.insertBefore(r,djs);
    fetch('/viral/a/feed.json',{cache:'no-cache'}).then(function(x){return x.json()}).then(function(d){
      /* every hit, not just 6 (Dan Dec 4): a swipeable strip of all covers + the count */
      var ps=r.querySelector('.vhn-ps'),all=(d.items||[]).filter(function(i){return i.img});all.forEach(function(i,k){
        var s=document.createElement('i');if(k<10)s.style.backgroundImage='url("'+i.img+'")';else s.dataset.bg=i.img;s.title=i.artists+' · '+i.title;if(i.type==='video')s.className='v';ps.appendChild(s)});
      var lazy=function(){[].forEach.call(ps.querySelectorAll('i[data-bg]'),function(s){if(s.offsetLeft<ps.scrollLeft+ps.clientWidth+400){s.style.backgroundImage='url("'+s.dataset.bg+'")';s.removeAttribute('data-bg')}})};
      ps.addEventListener('scroll',lazy,{passive:true});setTimeout(lazy,600);
      if(all.length)r.querySelector('.vhn-go').textContent='Swipe all '+all.length;
      r.querySelector('b').textContent=(d.items||[]).slice(0,3).map(function(i){return i.artists.split(' × ')[0]}).join(', ')+' and more: the blends everyone’s hearing';
    }).catch(function(){});
    return true;
  }
  function foot(){
    var a=document.querySelector('a[href="/blend/"]');if(!a||document.querySelector('a.vhn-f'))return;
    var f=document.createElement('a');f.href='/viral';f.className='vhn-f';f.textContent='Viral Hits';
    a.insertAdjacentElement('afterend',f);a.insertAdjacentText('afterend',' · ');
  }
  var tries=0;(function loop(){var a=top(),b=row();foot();if((!a||!b)&&++tries<40)setTimeout(loop,250)})();
})();
