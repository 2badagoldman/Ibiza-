// ibizadj.app/viral "Viral Hits" feed + Blend Studio shelf (Dec 3 2026, v20, 8s x5 megamix + clear backdrop + Rema x Wizkid Feel Alright + likes + comments + flow governor + Nissan v2 + desktop cinema backdrop + record covers + DJ opening megamix + party feed + cinematic Browse + watch pages): pinned, sha1-checked builder from GitHub branch viral-hits.
// Runs LAST (after youtube-build.js): it appends /viral pages + video entries to the sitemap. Any problem = logs SKIPPED, never fails the build.
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const BASE = 'https://raw.githubusercontent.com/2badagoldman/Ibiza-/62f292a2ecb3acb03caccf99e077824ff560ea00/viral/';
const CORE = '3c079d52fba9bf1c72f8efe3f11fddc1b9236275';
(async () => {
  try {
    const r = await fetch(BASE + 'viral-core.js'); if (!r.ok) throw new Error('core ' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (crypto.createHash('sha1').update(b).digest('hex') !== CORE) throw new Error('core sha mismatch');
    const f = path.join(__dirname, '.viral-core.js'); fs.writeFileSync(f, b);
    await require(f)(BASE, __dirname);
  } catch (e) { console.log('[viral] SKIPPED', e.message); }
})();
