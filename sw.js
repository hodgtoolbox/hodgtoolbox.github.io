// Fresh from the site when there's a signal, the last copy when there isn't.
const NAME='toolbox-1',PAGES=['','bidroom/','quote/','comp/','roofing/','siding/','decking/','rays-list/','assets/toolbox.css','assets/toolbox.js','roofing/roofcalc.js','siding/sidingcalc.js','comp/sunday.json','comp/pool.json','rays-list/hodgkins.json','assets/pdfjs/pdf.min.js','assets/pdfjs/pdf.worker.min.js','assets/fonts/barlow-latin-400-normal.woff2','assets/fonts/barlow-latin-600-normal.woff2','assets/fonts/barlow-semi-condensed-latin-600-normal.woff2','assets/fonts/barlow-semi-condensed-latin-700-normal.woff2'];
const key=u=>{u=new URL(u);u.search='';u.hash='';return u.href.replace(/index\.html$/,'')};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>Promise.all(PAGES.map(p=>{const u=new URL(p,registration.scope).href;return fetch(u,{cache:'no-cache'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})}))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('toolbox-')&&x!==NAME).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(registration.scope))return;
  const k=key(r.url),saved=()=>caches.open(NAME).then(c=>c.match(k));
  const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok&&!res.redirected){const copy=res.clone();e.waitUntil(caches.open(NAME).then(c=>c.put(k,copy)))}return res.redirected&&r.mode==='navigate'?Response.redirect(res.url,302):res});
  // a very slow signal counts as none, if there's a copy to show
  const slow=new Promise(ok=>setTimeout(ok,5000)).then(saved).then(c=>c||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(c=>c||(r.mode==='navigate'?caches.open(NAME).then(x=>x.match(registration.scope)):null)||Response.error())));
});
