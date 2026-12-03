/* nation.js — Ibiza Nations (Dan, Dec 3 2026): every country DJ wears its flag; its nation theme is the default
   theme for that DJ. Users can still flip themes with the heart (that choice is remembered per DJ; flipping round to
   Auto brings the nation theme back). Ibiza gallery photos keep rotating underneath. ?nation=0 turns it all off. */
(function(){
'use strict';
var d=document,h=d.documentElement;
if(window.__ibzNation||h.classList.contains('ibz-nonat'))return;window.__ibzNation=1;
var FL={mx:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'><path fill='#006847' d='M0 0h213.3v480H0z'/><path fill='#fff' d='M213.3 0h213.4v480H213.3z'/><path fill='#ce1126' d='M426.7 0H640v480H426.7z'/><ellipse cx='320' cy='250' rx='58' ry='62' fill='#8c5a2b' opacity='.9'/><path d='M276 288q44 30 88 0' stroke='#006847' stroke-width='9' fill='none'/><ellipse cx='320' cy='236' rx='26' ry='30' fill='#5b3a1a'/></svg>",do:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'><path fill='#002d62' d='M0 0h275v195H0z'/><path fill='#ce1126' d='M365 0h275v195H365zM0 285h275v195H0z'/><path fill='#002d62' d='M365 285h275v195H365z'/><path fill='#fff' d='M275 0h90v480h-90zM0 195h640v90H0z'/><circle cx='320' cy='240' r='34' fill='#006a3e' opacity='.85'/></svg>"};
var furl={};function F(c){return furl[c]||(furl[c]=FL[c]?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FL[c]):'https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/'+c+'.svg')}
/* motif tiles (tiny SVGs, tinted with the nation's motif colour) */
function svgU(s){return 'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)+'")'}
function MOT(kind,col){col=col||'#fff';var w='<svg xmlns="http://www.w3.org/2000/svg" ';
 if(kind==='stars')return [svgU(w+'width="80" height="80" viewBox="0 0 80 80" fill="'+col+'"><path d="M20 8l2.4 7.3H30l-6.2 4.5 2.4 7.3-6.2-4.5-6.2 4.5 2.4-7.3L10 15.3h7.6z"/><path d="M60 46l1.8 5.4h5.7l-4.6 3.4 1.8 5.4-4.7-3.4-4.6 3.4 1.7-5.4-4.6-3.4h5.7z" opacity=".7"/></svg>'),'80px'];
 if(kind==='ankara')return [svgU(w+'width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="'+col+'" stroke-width="2.2"><path d="M28 4l24 24-24 24L4 28z"/><path d="M28 16l12 12-12 12-12-12z"/><circle cx="28" cy="28" r="3" fill="'+col+'"/><path d="M0 0l8 8M56 0l-8 8M0 56l8-8M56 56l-8-8"/></svg>'),'56px'];
 if(kind==='uli')return [svgU(w+'width="72" height="72" viewBox="0 0 72 72" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round"><path d="M8 36c8-14 20-14 28 0s20 14 28 0"/><circle cx="36" cy="14" r="5"/><circle cx="36" cy="58" r="5"/><path d="M14 10l6 6M58 10l-6 6M14 62l6-6M58 62l-6-6"/></svg>'),'72px'];
 if(kind==='adire')return [svgU(w+'width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="'+col+'" stroke-width="2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="'+col+'"/><circle cx="36" cy="36" r="7"/><circle cx="36" cy="36" r="2.5" fill="'+col+'"/><path d="M30 6h12v12M6 30h12v12"/></svg>'),'48px'];
 if(kind==='tibeb')return [svgU(w+'width="60" height="30" viewBox="0 0 60 30" fill="'+col+'"><path d="M0 30L10 14 20 30zM20 30l10-16 10 16zM40 30l10-16 10 16z"/><path d="M5 10h50v2H5z" opacity=".7"/></svg>'),'60px 30px'];
 if(kind==='plaid')return [svgU(w+'width="40" height="40" viewBox="0 0 40 40" fill="'+col+'"><path d="M0 8h40v3H0zM0 26h40v6H0z" opacity=".8"/><path d="M8 0h3v40H8zM26 0h6v40h-6z" opacity=".6"/></svg>'),'40px'];
 if(kind==='sun')return [svgU(w+'width="120" height="120" viewBox="0 0 120 120" fill="'+col+'"><circle cx="30" cy="30" r="9"/><circle cx="90" cy="90" r="5" opacity=".6"/></svg>'),'120px'];
 if(kind==='lattice')return [svgU(w+'width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="'+col+'" stroke-width="2"><path d="M0 11h44M0 33h44M11 0v44M33 0v44"/><rect x="17" y="17" width="10" height="10" rx="2"/></svg>'),'44px'];
 if(kind==='rosette')return [svgU(w+'width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="'+col+'" stroke-width="1.8"><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="4" fill="'+col+'"/><path d="M32 12v8M32 44v8M12 32h8M44 32h8M18 18l6 6M46 46l-6-6M46 18l-6 6M18 46l6-6"/></svg>'),'64px'];
 if(kind==='saltire')return [svgU(w+'width="60" height="60" viewBox="0 0 60 60" fill="none" stroke="'+col+'" stroke-width="3"><path d="M0 0l60 60M60 0L0 60"/></svg>'),'60px'];
 if(kind==='ndebele')return [svgU(w+'width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="'+col+'" stroke-width="2.5"><rect x="4" y="4" width="16" height="16"/><path d="M28 4h16v16M4 28h16v16M28 28l16 16M44 28L28 44"/></svg>'),'48px'];
 if(kind==='diamond')return [svgU(w+'width="52" height="52" viewBox="0 0 52 52" fill="none" stroke="'+col+'" stroke-width="2"><path d="M26 6l20 20-20 20L6 26z"/><circle cx="26" cy="26" r="6"/></svg>'),'52px'];
 if(kind==='picado')return [svgU(w+'width="48" height="24" viewBox="0 0 48 24" fill="'+col+'"><path d="M0 0h48v6l-6 6-6-6-6 6-6-6-6 6-6-6-6 6-6-6z"/><circle cx="12" cy="18" r="2"/><circle cx="36" cy="18" r="2"/></svg>'),'48px 24px'];
 if(kind==='palm')return [svgU(w+'width="70" height="70" viewBox="0 0 70 70" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round"><path d="M35 62c0-14 2-24 6-32M41 30c-6-6-16-6-20-2M41 30c2-8 10-12 18-10M41 30c-2-8-10-14-18-12M41 30c6 0 14 4 16 12"/></svg>'),'70px'];
 return ['none','64px'];
}
/* DJ -> nation. key = css data-nation, fl = flags shown, lbl = what we call the DJ, hi = the hello line */
var N={
 usa:{k:'us',fl:['us'],lbl:'American DJ',hi:'Welcome to the party, America',m:'stars',c:['#3b74ff','#ff2d55','#ffffff']},
 country:{k:'us',fl:['us'],lbl:'Country · USA',hi:'Howdy, y’all',m:'stars',c:['#3b74ff','#ff2d55','#ffffff']},
 afrobeats:{k:'ng',fl:['ng','gh'],lbl:'Afrobeats · Naija & Ghana',hi:'Oya! The party don start',m:'ankara',c:['#00b35c','#ffffff','#fcd116']},
 igbo:{k:'ig',fl:['ng'],lbl:'Igbo DJ',hi:'Nnọọ! Welcome home',m:'uli',c:['#00b35c','#ffcf3f','#ffffff']},
 yoruba:{k:'yo',fl:['ng'],lbl:'Yoruba DJ',hi:'Ẹ káàbọ̀! Welcome',m:'adire',c:['#00b35c','#5aa9ff','#ffffff']},
 urhobo:{k:'ur',fl:['ng'],lbl:'Urhobo DJ',hi:'Migwo! Welcome to Warri',m:'ankara',c:['#00b35c','#ff4d4d','#ffffff']},
 habesha:{k:'et',fl:['et','er'],lbl:'Habesha DJ',hi:'Selam! እንኳን ደህና መጡ',m:'tibeb',c:['#0aa84f','#ffd60a','#ff4b4b']},
 congo:{k:'cd',fl:['cd'],lbl:'Congo DJ',hi:'Mbote! Bienvenue',m:'diamond',c:['#1a8cff','#ffd83a','#ff3b3b']},
 eastafrica:{k:'ea',fl:['ke','tz','ug','rw'],lbl:'East Africa DJ',hi:'Karibu! Welcome',m:'plaid',c:['#1fc24a','#ff2e45','#000000']},
 sudan:{k:'sd',fl:['sd','ss'],lbl:'Sudan DJ',hi:'أهلاً وسهلاً · Welcome',m:'ndebele',c:['#ff3049','#16b65a','#ffffff']},
 japan:{k:'jp',fl:['jp'],lbl:'Japan DJ',hi:'ようこそ · Welcome',m:'sun',c:['#ff2f55','#ffffff','#ff9fb6']},
 china:{k:'cn',fl:['cn'],lbl:'Chinese DJ',hi:'欢迎 · Welcome',m:'lattice',c:['#ff2a2a','#ffd400','#ff2a2a']},
 india:{k:'in',fl:['in'],lbl:'India DJ',hi:'स्वागत है · Welcome',m:'rosette',c:['#ff9933','#19b84a','#ffffff']},
 bollywood:{k:'in',fl:['in'],lbl:'Bollywood · India',hi:'स्वागत है · Welcome',m:'rosette',c:['#ff9933','#19b84a','#ffffff']},
 kpop:{k:'kr',fl:['kr'],lbl:'K-Pop · Korea',hi:'환영합니다 · Welcome',m:'lattice',c:['#ff3b55','#3b7bff','#ffffff']},
 jamaica:{k:'jm',fl:['jm'],lbl:'Jamaican DJ',hi:'Wah gwaan! Big up yuhself',m:'saltire',c:['#00b347','#ffd500','#000000']},
 dancehall:{k:'jm',fl:['jm'],lbl:'Dancehall · Jamaica',hi:'Wah gwaan! Big up yuhself',m:'saltire',c:['#00b347','#ffd500','#000000']},
 amapiano:{k:'za',fl:['za'],lbl:'Amapiano · South Africa',hi:'Sawubona! Welcome',m:'ndebele',c:['#00a86b','#ffb612','#de3831']},
 brazil:{k:'br',fl:['br'],lbl:'Brazilian DJ',hi:'Bem-vindo! Bora dançar',m:'diamond',c:['#00b347','#ffdf00','#4d7bff']},
 regional:{k:'mx',fl:['mx'],lbl:'Regional Mexican',hi:'¡Bienvenidos! Que suene la banda',m:'picado',c:['#00a86b','#ffffff','#ff2b45']},
 reggaeton:{k:'pr',fl:['pr'],lbl:'Reggaeton · Puerto Rico',hi:'¡Wepa! Bienvenidos',m:'palm',c:['#ff2b55','#ffffff','#2f6bff']},
 latin:{k:'la',fl:['mx','co','pr','do'],lbl:'Latin DJ',hi:'¡Bienvenidos a la fiesta!',m:'picado',c:['#ffb703','#ff3b5c','#2fd5c8']}
};
/* clean glyphs for the DJs that are a sound, not a country */
var P={globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',sun:'<circle cx="12" cy="10" r="4"/><path d="M12 2v2M4.9 4.9l1.4 1.4M2 10h2M20 10h2M17.7 6.3l1.4-1.4M3 17c3-2 6-2 9 0s6 2 9 0M3 21c3-2 6-2 9 0s6 2 9 0"/>',crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',note:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',tree:'<path d="M12 2l5 7h-3l4 6h-4l3 4H7l3-4H6l4-6H7z"/><path d="M12 19v3"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>',pad:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5M15 11h.01M18 13.5h.01"/>',heart:'<path d="M12 20s-7.5-4.6-9.2-9.1C1.6 7.5 3.8 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.2 0 5.4 3 4.2 6.4C19.5 15.4 12 20 12 20z"/>',wave:'<path d="M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4M21 12h0"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 6a6 6 0 0 1 6 6"/>',cross:'<path d="M12 2v20M5 8h14"/>',balloon:'<ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M12 16l-1 2h2zM12 18c0 2-2 2-2 4"/>',grad:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',glove:'<path d="M7 21v-6L4 11l2-1 3 3V4.5a1.5 1.5 0 0 1 3 0V11V3.5a1.5 1.5 0 0 1 3 0V11V5a1.5 1.5 0 0 1 3 0v10l-2 6z"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',spark:'<path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>'};
var G={all:'globe',ibiza:'sun',blends:'crown',djames:'crown',tiktok:'note',christmas:'tree',hsm:'grad',bigmichael:'glove',katseye:'eye',gamenight:'pad',pop:'star',hiphop:'mic',rnb:'heart',house:'wave',rock:'bolt',soul:'disc',gospel:'cross',kids:'balloon',spotify:'note',master:'spark',mydj:'spark'};
function glyph(id){var yr=/^y([0-9]{4})$/.exec(id||'');if(yr)return '<span class="nat-gl"><em>’'+yr[1].slice(2)+'</em></span>';var k=G[id]||'note';return '<span class="nat-gl"><svg viewBox="0 0 24 24" aria-hidden="true">'+P[k]+'</svg></span>'}
function stripe(c){return 'linear-gradient(90deg,'+c[0]+' 0 33.3%,'+c[1]+' 33.3% 66.6%,'+c[2]+' 66.6% 100%)'}
var EMO=new RegExp('(?:'+String.fromCharCode(55356)+'['+String.fromCharCode(56806)+'-'+String.fromCharCode(56831)+']){2} *','g');
function noEmo(el){if(!el)return;var w=d.createTreeWalker(el,4),n;while((n=w.nextNode()))if(EMO.test(n.nodeValue)){EMO.lastIndex=0;n.nodeValue=n.nodeValue.replace(EMO,'').replace(/ +$/,'')}EMO.lastIndex=0}
function get(k,dv){try{var v=localStorage.getItem(k);return v==null?dv:JSON.parse(v)}catch(e){return dv}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function curDJ(){try{if(window.Selector&&Selector.S&&Selector.S.genre)return Selector.S.genre}catch(e){}return get('sel_genre',null)}
function offFor(g){return !!get('ibzNatOff',{})[g]}
function setOff(g,v){var o=get('ibzNatOff',{});if(v)o[g]=1;else delete o[g];put('ibzNatOff',o)}

/* ---------- backdrop layer ---------- */
var L=null;
function layer(){if(!d.body)return null;if(!L){L=d.createElement('div');L.id='ibz-nat';L.setAttribute('aria-hidden','true');L.innerHTML='<i></i><b></b>'}
 var wall=d.getElementById('ibz-wall');
 if(wall&&wall.parentNode){if(L.nextElementSibling!==wall&&L.nextElementSibling!==d.getElementById('ibz-tfx'))wall.before(L)}
 else{var p=d.getElementById('ibz-photos')||d.getElementById('art-bg')||d.getElementById('lxbg');if(p&&p.parentNode){if(p.nextElementSibling!==L)p.after(L)}else if(!L.parentNode)d.body.prepend(L)}
 return L}

/* ---------- apply the DJ's nation ---------- */
var last=null,lastOn=null;
function apply(fromPick){
 var g=curDJ(),n=N[g];
 if(h.classList.contains('xmas'))n=null;               /* Christmas mode is the user's pick: it wins */
 var on=!!(n&&!offFor(g));
 h.classList.toggle('nat-dj',!!n);
 if(n){h.setAttribute('data-nation',n.k)}else h.removeAttribute('data-nation');
 h.classList.toggle('ibz-nat',on);
 if(n){var mt=MOT(n.m,n.c[2]==='#000000'?n.c[1]:(n.c[2]||'#fff'));h.style.setProperty('--nat-motif',mt[0]);h.style.setProperty('--nat-ms',mt[1]);h.style.setProperty('--nat-flag','url("'+F(n.fl[0])+'")');h.style.setProperty('--nat-stripe',stripe(n.c))}
 var l=layer();
 hello(g,n);
 if(on&&fromPick&&(g!==last)&&!h.classList.contains('lx-calm'))sweep();
 last=g;lastOn=on;
}
function sweep(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}var o=d.getElementById('nat-sweep');if(o)o.remove();var s=d.createElement('div');s.id='nat-sweep';s.setAttribute('aria-hidden','true');d.body.appendChild(s);setTimeout(function(){s.remove()},1500)}
var shownFor=null;
function hello(g,n){
 var st=d.getElementById('start');
 if(st){var sf=st.querySelector('.nat-sf');if(!sf){sf=d.createElement('img');sf.className='nat-sf';sf.alt='';st.insertBefore(sf,st.firstChild)}if(n)sf.src=F(n.fl[0]);noEmo(d.getElementById('start-label'))}
 if(!st||!st.parentNode)return;
 var el=d.getElementById('nat-hello');
 if(!el){el=d.createElement('div');el.id='nat-hello';el.setAttribute('role','note');st.parentNode.insertBefore(el,st)}
 if(!n){shownFor=null;return}
 if(shownFor===g)return;shownFor=g;
 el.innerHTML='<span class="nat-fl">'+n.fl.slice(0,4).map(function(c){return '<img alt="" src="'+F(c)+'">'}).join('')+'</span><span><b></b><br><span></span></span>';
 el.querySelector('b').textContent=n.lbl;el.querySelector('span span').textContent=n.hi;
 el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
}

/* ---------- DJ tiles ---------- */
function tiles(){
 var box=d.getElementById('genres');if(!box)return;
 var ts=box.querySelectorAll('.gtile[data-genre]');
 for(var i=0;i<ts.length;i++){var t=ts[i],id=t.getAttribute('data-genre');if(t.__nat===id)continue;t.__nat=id;
  noEmo(t.querySelector('b'));
  var old=t.querySelector('.nat-mark');if(old)old.remove();
  var n=N[id],m=d.createElement('nat-m');m.setAttribute('aria-hidden','true');
  if(n){m.className='nat-mark n'+Math.min(n.fl.length,4);m.innerHTML=n.fl.slice(0,4).map(function(c){return '<img alt="" src="'+F(c)+'">'}).join('');
   t.classList.add('nat');t.style.setProperty('--f1',n.c[0]);t.style.setProperty('--f2',n.c[1]==='#ffffff'?n.c[2]:n.c[1]);t.style.setProperty('--nat-wm','url("'+F(n.fl[0])+'")');t.style.setProperty('--nat-stripe',stripe(n.c));
   if(!t.querySelector('.nat-lbl')){var lb=d.createElement('em');lb.className='nat-lbl';lb.style.fontStyle='normal';lb.textContent=n.lbl;t.appendChild(lb)}}
  else{m.className='nat-mark';m.innerHTML=glyph(id);var tp=pic(id);if(tp){t.classList.add('nat-art');t.style.setProperty('--nat-wm','url("'+tp+'")')}}
  t.appendChild(m)}
}

/* ---------- the heart: flipping themes on a nation DJ remembers the choice; Auto brings the nation back ---------- */
var wasOn=false;
d.addEventListener('pointerdown',function(e){var b=e.target&&e.target.closest&&e.target.closest('#ibz-th');if(b)wasOn=h.classList.contains('ibz-nat')},true);
d.addEventListener('click',function(e){
 var b=e.target&&e.target.closest&&e.target.closest('#ibz-th');if(!b||e.target.closest('#ibz-thx'))return;
 var g=curDJ(),n=N[g];if(!n)return;
 if(wasOn){setOff(g,1);setTimeout(function(){apply(false)},0);return}
 setTimeout(function(){var t='auto';try{t=localStorage.getItem('ibzTheme')||'auto'}catch(_){}
  if(t==='auto'&&!h.classList.contains('xmas')){setOff(g,0);apply(false);var lab=d.getElementById('ibz-thl');if(lab){lab.textContent=n.lbl.split(' · ')[0]+' theme · default';lab.classList.add('show')}}},90);
},true);

/* ---------- wiring: re-check when the DJ grid re-renders (every DJ pick), and on xmas/class changes ---------- */
var q=0;function soon(fromPick){if(q)return;q=setTimeout(function(){q=0;tiles();apply(fromPick)},60)}
function boot(){
 tiles();apply(false);
 var box=d.getElementById('genres');
 if(box)new MutationObserver(function(){soon(true)}).observe(box,{childList:true});
 var lbl=d.getElementById('start-label');if(lbl)new MutationObserver(function(){noEmo(lbl)}).observe(lbl,{childList:true,characterData:true,subtree:true});
 var hx=h.classList.contains('xmas');
 new MutationObserver(function(){var x=h.classList.contains('xmas');if(x!==hx){hx=x;apply(false)}}).observe(h,{attributes:true,attributeFilter:['class']});
 if(d.body)new MutationObserver(function(){if(L&&(!L.parentNode||(d.getElementById('ibz-wall')&&L.nextElementSibling!==d.getElementById('ibz-wall')&&L.nextElementSibling!==d.getElementById('ibz-tfx'))))layer()}).observe(d.body,{childList:true});
 setTimeout(function(){tiles();apply(false)},1500);setTimeout(function(){tiles();apply(false)},4500);
 addEventListener('storage',function(e){if(e.key==='sel_genre'||e.key==='ibzNatOff')apply(false)});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();

/* ---------- v2 (Dan, Dec 3 10:49): every DJ wears its flag EVERYWHERE it appears, and no icon is a blank colour blob.
   Nation DJs -> their flag. Sound DJs -> a defining artist picture. Feature tiles (Remix, Wonder...) -> a real photo. ---------- */
var XF={ibiza:['es']};                       /* flag chips only (no nation theme) */
function dz(a){return '/api/img?u='+encodeURIComponent('https://api.deezer.com/artist/'+a+'/image?size=big')}
function wm(p,w){return '/api/img?u='+encodeURIComponent('https://upload.wikimedia.org/wikipedia/commons/thumb/'+p+'/'+(w||960)+'px-'+p.split('/').pop())}
var PH={beach:wm('7/71/O_Beach_Ibiza.jpg'),rocks:wm('f/f1/Ibiza_Rocks_2019.jpg'),boat:wm('1/11/Pukka_Up_boat_party-Ibiza_Spain-Andres_Larin.jpg')};
var AR={pop:12246,hiphop:246791,rnb:5531258,rock:412,house:542,soul:166,gospel:295,tiktok:5578942,katseye:271210292,y2026:1176900,y2016:4050205,y2010:564,y2003:66,y2000:483,christmas:65,bigmichael:259,hsm:5007};
function flags(id){var n=N[id];return n?n.fl:(XF[id]||null)}
function pic(id){var n=N[id];if(n)return F(n.fl[0]);if(id==='kids'||id==='gamenight')return null;if(AR[id])return dz(AR[id]);return id==='ibiza'||id==='all'?PH.beach:(id==='blends'||id==='djames')?PH.rocks:PH.boat}
function chip(fl,cls){var s=d.createElement('nat-c');s.className='nat-fc '+(cls||'');s.setAttribute('aria-hidden','true');s.innerHTML=fl.slice(0,3).map(function(c){return '<img alt="" src="'+F(c)+'">'}).join('');return s}
function idOf(el){return el.getAttribute('data-ln')||el.getAttribute('data-dj')||el.getAttribute('data-genre')||''}
var FT=[['#lxenter',PH.beach],['#lxremix',PH.rocks],['.wd-hero',dz(75798)],['*',dz(525046)]];
function marks(){
 /* Listen now row */
 var a=d.querySelectorAll('.ln-card[data-ln]');
 for(var i=0;i<a.length;i++){var c=a[i],id=idOf(c);if(c.__np===id)continue;c.__np=id;
  var pc=pic(id);if(pc)c.style.setProperty('--img','url("'+pc+'")');noEmo(c);var o=c.querySelector('.nat-fc');if(o)o.remove();
  var fl=flags(id);c.classList.toggle('nat-ln',!!N[id]);if(fl){var ic=c.querySelector('i');c.insertBefore(chip(fl,'ln'),ic?ic.nextSibling:c.firstChild)}}
 /* Choose-DJ pill + its menu */
 var m=d.querySelector('.djm');
 if(m){var mid=m.getAttribute('data-dj')||curDJ();if(m.__np!==mid){m.__np=mid;var mp=pic(mid);if(mp)m.style.setProperty('--djpic','url("'+mp+'")');else m.style.removeProperty('--djpic');m.classList.toggle('nat-pill',!!flags(mid));
  var bt=m.querySelector('.djm-btn');if(bt){var oc=bt.querySelector('.nat-fc');if(oc)oc.remove();var f2=flags(mid);if(f2){var bb=bt.querySelector('b');bt.insertBefore(chip(f2,'pill'),bb?bb.nextSibling:null)}}}}
 a=d.querySelectorAll('.djm-i[data-dj]');
 for(i=0;i<a.length;i++){var it=a[i],di=idOf(it);if(it.__np===di)continue;it.__np=di;noEmo(it);var dot=it.querySelector('i');
  var dp=pic(di);if(dot&&dp){dot.style.background='url("'+pic(di)+'") center/cover,linear-gradient(135deg,var(--g1),var(--g2))';dot.classList.toggle('nat-dot',!!N[di])}}
 /* phone Home: Jump back in + Your DJs */
 a=d.querySelectorAll('.ibzf-jump[data-dj] .sw');
 for(i=0;i<a.length;i++){var sw=a[i],si=idOf(sw.parentNode);if(sw.__np===si)continue;sw.__np=si;var sp2=pic(si);if(sp2)sw.style.background='url("'+sp2+'") center/cover';sw.classList.add('nat-sw');
  var of=sw.querySelector('.nat-fc');if(of)of.remove();var f3=flags(si);if(f3)sw.appendChild(chip(f3,'sw'))}
 a=d.querySelectorAll('.ibzf-row.djs2>button[data-dj]>span');
 for(i=0;i<a.length;i++){var sp=a[i],pi=idOf(sp.parentNode);if(sp.__np===pi)continue;sp.__np=pi;var f4=flags(pi);
  var oz=sp.querySelector('.nat-fc');if(oz)oz.remove();if(f4)sp.insertBefore(chip(f4,'tag'),sp.firstChild);else if(pic(pi)&&!sp.querySelector('.nat-av')){var im=d.createElement('img');im.className='nat-av';im.alt='';im.src=pic(pi);sp.insertBefore(im,sp.firstChild)}}
 /* home feature tiles: a real picture instead of the colour blob */
 a=d.querySelectorAll('.neo-feats>*');
 for(i=0;i<a.length;i++){var t=a[i];if(t.__np)continue;t.__np=1;for(var k=0;k<FT.length;k++){if(FT[k][0]==='*'||t.matches(FT[k][0])){t.style.setProperty('--nf-pic','url("'+FT[k][1]+'")');t.classList.add('nf-pic');break}}}
}
var mq=0;function marksSoon(){if(mq)return;mq=setTimeout(function(){mq=0;try{marks()}catch(e){}},250)}
function bootMarks(){marks();if(d.body)new MutationObserver(marksSoon).observe(d.body,{childList:true,subtree:true});
 var m=d.querySelector('.djm');if(m)new MutationObserver(marksSoon).observe(m,{attributes:true,attributeFilter:['data-dj']});
 setTimeout(function(){var m2=d.querySelector('.djm');if(m2&&m2!==m)new MutationObserver(marksSoon).observe(m2,{attributes:true,attributeFilter:['data-dj']});marks()},3000)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',bootMarks);else bootMarks();
window.IbizaNations={map:N,pic:pic,apply:apply,flag:F};
})();
