// HODG ToolBox: pieces every tool shares
(function(){
var a=document.querySelector('.tb-nav a[aria-current=page]'),b=a&&a.closest('.tb-in');
if(b)b.scrollLeft=a.offsetLeft-b.offsetLeft-(b.clientWidth-a.offsetWidth)/2; // on a phone, slide the bar so the open tool is in view
var TB=window.TB={},here=document.currentScript.src.replace(/assets\/toolbox\.js.*$/,''),tm;
var esc=TB.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
TB.get=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
TB.put=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
TB.toast=function(m,undo){
  var t=document.querySelector('.tb-toast');if(!t){t=document.createElement('div');t.className='tb-toast';t.setAttribute('role','status');document.body.append(t)}
  t.textContent=m;if(undo){var u=document.createElement('button');u.type='button';u.textContent='Undo';u.onclick=function(){t.classList.remove('on');undo()};t.append(u)}
  requestAnimationFrame(function(){t.classList.add('on')});clearTimeout(tm);tm=setTimeout(function(){t.classList.remove('on')},undo?7000:2600);
};
// A dialog that closes with Escape, its own buttons, or a tap outside, and puts focus back where it was
TB.dialog=function(html,o){
  o=o||{};var from=document.activeElement,ov=document.createElement('div');ov.className='tb-ov';
  ov.innerHTML='<div class="tb-dlg'+(o.wide?' wide':'')+'" role="dialog" aria-modal="true" tabindex="-1"'+(o.label?' aria-label="'+esc(o.label)+'"':'')+'>'+html+'</div>';
  function key(e){if(e.key==='Escape')end()}
  function end(v){if(!ov.isConnected)return;ov.remove();document.removeEventListener('keydown',key);if(from&&from.focus)from.focus({preventScroll:true});if(o.done)o.done(v)}
  ov.onclick=function(e){if(e.target===ov)end()};document.addEventListener('keydown',key);document.body.append(ov);ov.firstChild.focus();return{el:ov.firstChild,close:end};
};
TB.ask=function(text,ok){return new Promise(function(res){
  var d=TB.dialog('<p style="margin:0">'+esc(text)+'</p><div class="tb-acts"><button type="button" class="tb-btn" data-n>Cancel</button><button type="button" class="tb-btn main" data-y>'+esc(ok)+'</button></div>',{label:text,done:function(v){res(v===true)}});
  d.el.querySelector('[data-n]').onclick=function(){d.close()};d.el.querySelector('[data-y]').onclick=function(){d.close(true)};d.el.querySelector('[data-y]').focus()})};
TB.help=function(o){
  var d=TB.dialog('<h2>'+esc(o.title)+'</h2><ol class="tb-how">'+o.steps.map(function(s){return'<li><h3>'+s[0]+'</h3><p>'+s[1]+'</p></li>'}).join('')+'</ol><div class="tb-acts tb-foot">'+(o.sample?'<button type="button" class="tb-btn main" data-s>'+esc(o.sample[0])+'</button>':'')+'<button type="button" class="tb-btn" data-c>Close</button></div>',{wide:1,label:o.title});
  d.el.querySelector('[data-c]').onclick=function(){d.close()};if(o.sample)d.el.querySelector('[data-s]').onclick=function(){d.close();o.sample[1]()};
};
// Puts the page title and a ? button on one line
TB.helpButton=function(h1,o){
  var w=document.createElement('div'),b=document.createElement('button');w.className='tb-ttl';b.type='button';b.className='tb-btn tb-help';b.innerHTML='<i aria-hidden="true">?</i><span>How to use</span>';b.onclick=function(){TB.help(o)};h1.replaceWith(w);w.append(h1,b);return b;
};
TB.copy=function(t){
  function old(){var a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();var g=document.execCommand('copy');a.remove();TB.toast(g?'Copied':'Couldn’t copy here. Try Print instead.')}
  try{navigator.clipboard.writeText(t).then(function(){TB.toast('Copied')},old)}catch(e){old()}
};
TB.print=function(title,html){
  var p=document.getElementById('tb-prn');if(!p){p=document.createElement('div');p.id='tb-prn';document.body.append(p)}
  var was=document.title;p.innerHTML='<style>@page{margin:14mm}</style>'+html;document.title=title;document.body.classList.add('tb-printing');
  addEventListener('afterprint',function(){document.title=was;document.body.classList.remove('tb-printing')},{once:true});window.print();
};
// Carries items over to Bidroom, which shows them for a check before adding them
TB.send=function(from,job,items){
  if(!items.length){TB.toast('Nothing to send yet');return}
  if(!TB.put('bidroom-inbox',{from:from,job:job||'',items:items,at:Date.now()})){TB.toast('Couldn’t send. This device’s storage is full or blocked.');return}
  location.href=here+'bidroom/';
};
// Named jobs saved on this device. o: key, before (element), get, load, blank, empty
TB.jobs=function(o){
  var s=document.createElement('section');s.className='tb-job';s.setAttribute('aria-label','This job');
  s.innerHTML='<div class="n"><label for="tbJ">Job name</label><input id="tbJ" autocomplete="off"></div><button type="button" class="tb-btn main s">Save job</button><div class="o"><label for="tbO">Saved on this device</label><select id="tbO"></select></div><button type="button" class="tb-btn d" hidden>Delete</button><button type="button" class="tb-btn w">New job</button>';
  o.before.before(s);var n=s.querySelector('#tbJ'),sel=s.querySelector('#tbO'),del=s.querySelector('.d'),all=function(){return TB.get(o.key,{})};
  var copy=function(x){return JSON.parse(JSON.stringify(x))},flat=function(x){x=copy(x);delete x.open;return JSON.stringify(x)};
  function draw(){var j=o.get(),l=all(),k=Object.keys(l).sort(function(a,b){return a.localeCompare(b)});n.value=j.job||'';
    sel.innerHTML='<option value="">'+(k.length?'Open a saved job':'No saved jobs yet')+'</option>'+k.map(function(x){return'<option value="'+esc(x)+'">'+esc(x)+', '+new Date(l[x].at).toLocaleDateString('en-US')+'</option>'}).join('');
    sel.value=j.open&&l[j.open]?j.open:'';del.hidden=!sel.value;s.querySelector('.o').hidden=!k.length}
  function safe(){var j=o.get(),l=all();return o.empty(j)||(j.open&&l[j.open]&&flat(l[j.open].job)===flat(j))}
  function load(j){o.load(j);draw()}
  n.oninput=function(){o.get().job=n.value;o.changed()};
  n.onkeydown=function(e){if(e.key==='Enter')s.querySelector('.s').click()};
  s.querySelector('.s').onclick=async function(){var j=o.get(),k=n.value.trim(),l=all();if(!k){TB.toast('Type a job name first');n.focus();return}
    if(l[k]&&j.open!==k&&!await TB.ask('“'+k+'” is already saved. Replace it with this job?','Replace'))return;
    j.job=k;j.open=k;l[k]={at:Date.now(),job:copy(j)};if(!TB.put(o.key,l)){TB.toast('Couldn’t save. This device’s storage is full or blocked.');return}o.changed();draw();TB.toast('Saved')};
  sel.onchange=async function(){var k=sel.value,l=all();if(!l[k]){draw();return}if(!safe()&&!await TB.ask('Open “'+k+'”? Changes to the job on screen aren’t saved.','Open it')){draw();return}var j=copy(l[k].job);j.open=k;load(j);TB.toast('Opened '+k)};
  del.onclick=function(){var k=sel.value,l=all(),was=l[k],j=o.get();if(!was)return;delete l[k];TB.put(o.key,l);j.open='';draw();TB.toast('Deleted '+k,function(){var m=all();m[k]=was;TB.put(o.key,m);j.open=k;draw()})};
  function swap(j,msg){var was=copy(o.get()),clean=o.empty(was);load(j);TB.toast(msg,clean?0:function(){load(was)})}
  s.querySelector('.w').onclick=function(){swap(o.blank(),'New job started');n.focus()};
  draw();return{draw:draw,swap:swap};
};
// Keep the tools working where the signal drops. Pages still come fresh from the site whenever there is one.
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))addEventListener('load',function(){navigator.serviceWorker.register(here+'sw.js').catch(function(){})});
})();
