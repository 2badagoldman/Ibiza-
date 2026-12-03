// nation-build.js: Ibiza Nations layer (Dan, Dec 3 2026). Runs right before share.js.
// Injects the early head snippet + /nation.css into <head> and /nation.js before </body> on the app pages.
const fs=require('fs'),path=require('path');
const P='public';
for(const f of ['nation.js','nation.css'])if(!fs.existsSync(path.join(P,f))){console.error('nation-build: missing public/'+f);process.exit(1)}
const SKIP=/^(admin|enter|privacy|terms|iq|demo|offline|404)\b/;
const HEAD='<script id="nat-head">'+"(function(){try{var h=document.documentElement;if(/[?&]nation=0/.test(location.search)){h.classList.add('ibz-nonat');return}var M={usa:'us',country:'us',afrobeats:'ng',igbo:'ig',yoruba:'yo',urhobo:'ur',habesha:'et',congo:'cd',eastafrica:'ea',sudan:'sd',japan:'jp',china:'cn',india:'in',bollywood:'in',kpop:'kr',jamaica:'jm',dancehall:'jm',amapiano:'za',brazil:'br',regional:'mx',reggaeton:'pr',latin:'la'};var q=/[?&]dj=([a-z0-9]+)/.exec(location.search),home=(location.pathname=='/'||location.pathname=='/index.html');var g=q?q[1]:home?null:JSON.parse(localStorage.getItem('sel_genre')||'null');var n=M[g];if(!n)return;h.setAttribute('data-nation',n);h.classList.add('nat-dj');var off={};try{off=JSON.parse(localStorage.getItem('ibzNatOff')||'{}')}catch(e){}if(!off[g])h.classList.add('ibz-nat')}catch(e){}})();"+'</script><link rel="stylesheet" href="/nation.css?v=2">';
const TAIL='<script src="/nation.js?v=2" defer></script>';
let n=0;
for(const f of fs.readdirSync(P)){
  if(!f.endsWith('.html')||SKIP.test(f))continue;
  const p=path.join(P,f);let s=fs.readFileSync(p,'utf8');
  if(s.includes('id="nat-head"')||!s.includes('</head>')||!s.includes('</body>'))continue;
  s=s.replace('</head>',HEAD+'</head>');
  const i=s.lastIndexOf('</body>');s=s.slice(0,i)+TAIL+s.slice(i);
  fs.writeFileSync(p,s);n++;console.log('nation-build: '+f);
}
// phone player title-cases DJ names ("Usa DJ"): keep country codes upper-case
{const q=path.join(P,'ibzm.js');if(fs.existsSync(q)){let z=fs.readFileSync(q,'utf8');const A=".replace(/\\bDj\\b/, 'DJ');";if(z.includes(A)&&!z.includes('nat-uc')){z=z.replace(A,".replace(/\\bDj\\b/, 'DJ').replace(/\\b(Usa|Uk|Ea)\\b/g,function(m){return m.toUpperCase()})/*nat-uc*/;");fs.writeFileSync(q,z);console.log('nation-build: ibzm USA name')}}}
if(!fs.readFileSync(path.join(P,'index.html'),'utf8').includes('nat-head')){console.error('nation-build: index.html not patched');process.exit(1)}
console.log('nation-build: patched '+n+' pages');
