{
// Prices, texts and packages are already in the page. This file adds the order form and the motion.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const G=JSON.parse($('#cfg').textContent),T=G.t,H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||H.classList.contains('still');
if(calm)H.classList.add('still');

// before / after
$$('.wipe').forEach((w,i)=>{const r=$('input',w),set=v=>w.style.setProperty('--x',v+'%');let own=false;r.oninput=()=>{own=true;set(r.value)};if(calm)return;
 new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const t0=performance.now()+300+(i%3)*140;(function f(t){if(own)return;const k=Math.min(1,Math.max(0,(t-t0)/2600)),v=62+26*Math.sin(k*Math.PI*2)*(1-k*.35);set(v);r.value=v;if(k<1)requestAnimationFrame(f)})(t0)},{threshold:.4}).observe(w)});

// ad measurement, only when the owner has set a Pixel
function track(n,d){try{window.fbq&&fbq('track',n,d)}catch{}}
if(G.pixel&&!H.dataset.preview){const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
 const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(s);fbq('init',G.pixel);fbq('track','PageView')}

// package tabs
const tab=(id,focus)=>{const t=$('.tabs [data-s="'+id+'"]');$$('[data-s]').forEach(b=>{const on=b.dataset.s===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});$$('.panel').forEach(p=>{p.hidden=p.id!=='s-'+id})};
$('.tabs')?.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const b=$$('.tabs [data-s]:not([hidden])'),i=b.findIndex(x=>x.ariaSelected==='true'||x.getAttribute('aria-selected')==='true');tab(b[(i+d+b.length)%b.length].dataset.s,true)});
const F=$('#form'),K=$('#pack'),opt=()=>K.selectedOptions[0],Q=$('#qty'),bnp=G.lang==='bn',num=v=>String(v),cash=v=>num(G.cur==='BDT'?Math.round(v).toLocaleString('en-US')+(bnp?' টাকা':' BDT'):'$'+(Math.round(v*100)/100).toLocaleString('en-US'));let off=null,asked='';const total=()=>{const o=opt(),q=o?.dataset.q?Math.max(1,Math.min(1e4,Math.round(+Q.value)||1)):1,u=+o?.dataset.u||0;$('#ql').hidden=!o?.dataset.q;const m=o?.dataset.m||'',tail=m.includes(' / ')?m.slice(m.indexOf(' / ')):'';$('#on').textContent=asked||o?.dataset.n||o?.textContent||'';$('#total').innerHTML=off&&u?`<s>${esc(cash(u*q))}</s>${esc(cash(G.cur==='BDT'?Math.round(u*q*(100-off.pct)/100):u*q*(100-off.pct)/100))}${tail}`:esc(o?.dataset.q?cash(u*q):m)};
if(K){const has=v=>[...K.options].some(o=>o.value===v),was=has(K.dataset.first)?K.dataset.first:'custom';K.value=was;total();K.onchange=total;Q.oninput=total}
// the order sheet: what, which one, name and number
const D=$('#od');let step=0,via=1;
const show=n=>{const again=D.querySelector('.done');if(again){again.remove();D.classList.remove('ok');pics=[];list();$('#note').value=''}
 step=n;$$('[data-st]',D).forEach(x=>x.hidden=+x.dataset.st!==n);const L=n===2&&$('[data-ov]:not([hidden])',D);$('#oh').textContent=L?L.dataset.t:$(`[data-st="${n}"]`,D).dataset.h;$('#ob').hidden=n===1;D.dataset.n=n;
 if(!D.open){D.showModal();H.classList.add('oo');history.pushState({od:1},'')}D.scrollTop=0;$('#oh').focus({preventScroll:true})};
const pick=(id,b)=>{const L=$(`[data-ov="${id}"]`,D),k=L?$$('[data-p]:not(.oq)',L):[];via=1;if(k.length<1){K.value='custom';asked=b?$('b',b).textContent:'';total();return show(3)}$$('[data-ov]',D).forEach(x=>x.hidden=x!==L);if(k.length===1){K.value=k[0].dataset.p;asked='';Q.value=1;total();return show(3)}via=2;show(2)};
const start=()=>D.dataset.v?pick(D.dataset.v):show(1);
if(D){const shut=()=>{D.close()};$('#ox').onclick=shut;$('#ob').onclick=$('#oc').onclick=()=>show(step===3&&via===2?2:1);D.onclick=e=>{if(e.target===D)shut()};
 D.addEventListener('close',()=>{H.classList.remove('oo');if(history.state?.od)history.back()});addEventListener('popstate',()=>{if(D.open)D.close()});
 try{$('#name').value=localStorage.oname||'';$('#contact').value=localStorage.otel||''}catch{}
 $('#ow').onclick=()=>{$('#ow').href=G.wa+'?text='+encodeURIComponent([T.msg+':',said(),$('#name').value&&T.nm+': '+$('#name').value,$('#note').value&&T.nt+': '+$('#note').value].filter(Boolean).join('\n'))};
 if(location.hash==='#order')start()}
const said=()=>{const x=opt();return asked?`${asked} (${x.textContent})`:x.dataset.n?`${x.dataset.n}${x.dataset.q?' × '+(+Q.value||1):''} (${$('#total').lastChild?.textContent||x.dataset.m})`:x.textContent};
document.addEventListener('click',e=>{const s=e.target.closest('[data-s]');if(s){tab(s.dataset.s,true);return}
 const k=e.target.closest('[data-code]');if(k&&K){$('#code').value=k.dataset.code;$('details.cp',D).open=true;code();show(D.dataset.v?2:1);return}
 const v=e.target.closest('[data-v]');if(v){const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+v.dataset.v+'?autoplay=1&rel=0';f.allow='autoplay; fullscreen';f.title='Video';v.replaceWith(f);return}
 const p=e.target.closest('[data-p]');if(p&&K){e.preventDefault();K.value=p.dataset.p;asked=p.dataset.p==='custom'?p.dataset.n||'':'';Q.value=1;total();show(3);track('InitiateCheckout',{content_ids:[p.dataset.p]});return}
 const v2=e.target.closest('[data-o]');if(v2){pick(v2.dataset.o,v2);return}
 const go=e.target.closest('[data-od],a[href="#order"]');if(go&&D){e.preventDefault();start();return}
 const qd=e.target.closest('[data-qd]');if(qd){Q.value=Math.max(1,Math.min(1e4,(Math.round(+Q.value)||1)+ +qd.dataset.qd));total();return}
 if(e.target.closest('[data-c]'))track('Contact')});

// photos, offer code and the calculator
let pics=[];const list=()=>{$('#picl').innerHTML=pics.map((f,i)=>`<li>${esc(f.name)}<button type="button" data-rm="${i}" aria-label="${bnp?'সরান':'Remove'}">✕</button></li>`).join('')};
if(F){$('#pics').onchange=e=>{const add=[...e.target.files];const big=add.some(f=>f.size>15e6);pics=pics.concat(add.filter(f=>f.size<=15e6)).slice(0,10);e.target.value='';list();$('#err').textContent=big?G.m.big:''};$('#picl').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){pics.splice(+b.dataset.rm,1);list()}}}
async function code(){const v=$('#code').value.trim(),m=$('#codem');off=null;m.textContent='';if(v)try{const r=await fetch('/api/coupon?code='+encodeURIComponent(v));if(r.ok){off=await r.json();m.textContent=G.m.codeOk.replace('#',num(off.pct))}else m.textContent=bnp?'কোডটি চালু নেই':'This code is not active'}catch{}total()}
if($('#codeb')){$('#codeb').onclick=code;$('#code').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();code()}}}
const cn=$('#cn');if(cn){let mix='';const run=()=>{const L=G.calc[$('#cs').value],n=Math.min(5000,Math.max(0,Math.round(+cn.value)||0));if(!L||!n){$('#cp').textContent=$('#cl').textContent='';return}
  const best=[0],from=[-1];for(let i=1;i<=n;i++){best[i]=1/0;L.forEach(([c,p],j)=>{const v=best[Math.max(0,i-c)]+p;if(v<best[i]){best[i]=v;from[i]=j}})}
  const use={};let i=n,d=0;while(i>0){const j=from[i];use[j]=(use[j]||0)+1;d+=L[j][2];i-=L[j][0]}mix=Object.entries(use).sort((a,b)=>b[0]-a[0]).map(([j,k])=>`${num(k)} × ${L[j][3]}`).join(' + ');$('#cp').textContent=cash(best[n]);$('#cl').textContent=mix+', '+G.m.calcD.replace('#',num(d))};
 cn.oninput=run;const cs=$('#cs');cs.onchange=run;run();$('#cg').onclick=()=>{const L=G.calc[cs.value],one=Object.keys(G.calc).length&&/^[1১] × /.test(mix)&&!mix.includes('+')?[...K.options].find(o=>o.dataset.n?.includes(mix.slice(4)+',')&&o.dataset.u):null;K.value=one?one.value:'custom';$('#note').value=(cs.selectedOptions?.[0]?.textContent||'')+' '+num(cn.value)+(bnp?'টি ছবি: ':' photos: ')+mix+' = '+$('#cp').textContent;asked=one?'':$(`[data-ov="${cs.value}"]`)?.dataset.t||'';total();show(3)}}

F?.addEventListener('submit',async e=>{e.preventDefault();const err=$('#err'),b=$('#go'),v=k=>$('#'+k).value.trim();err.textContent='';
 const o={pack:v('pack'),name:v('name'),contact:v('contact'),files:'',note:(asked?asked+': ':'')+v('note'),pay:'',qty:+Q.value||1,code:off?off.code:'',lang:G.lang,site:$('#site').value,from:H.dataset.page};
 if(!o.name||!o.contact){err.textContent=T.need;return}
 if(!/^\S+@\S+\.\S+$/.test(o.contact)&&(o.contact.match(/[\d০-৯]/g)||[]).length<8){err.textContent=T.bad;return}
 b.disabled=true;b.textContent=T.busy;let r=null;
 try{const a=new AbortController();setTimeout(()=>a.abort(),12000);const q=await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),signal:a.signal});r=await q.json();if(!q.ok){if(['first','code'].includes(r.e)){off=null;total();b.disabled=false;b.textContent=T.send;err.textContent=r.e==='first'?(bnp?'এই অফার শুধু প্রথম অর্ডারে। কোড ছাড়া পাঠান।':'This offer is for a first order only. Send again without the code.'):(bnp?'কোডটি চালু নেই':'This code is not active');return}r=null}}catch{}
 let bad=0;if(r?.id)for(const [i,f] of pics.entries()){b.textContent=`${G.m.up} ${num(i+1)}/${num(pics.length)}`;try{const q=await fetch(`/api/upload?id=${r.id}&name=${encodeURIComponent(f.name)}`,{method:'POST',headers:{'x-order-key':r.key},body:f});if(!q.ok)bad++}catch{bad++}}
 b.disabled=false;b.textContent=T.send;const ok=!!(r&&r.id),x=opt(),label=said();try{localStorage.oname=o.name;localStorage.otel=o.contact;if(o.pack==='club'&&r?.id)localStorage['dz-club']=r.id;if(r?.id)window.DMApp?.order(JSON.stringify({id:r.id,key:r.key,label:r.label,price:r.price}))}catch{}
 const m=[T.msg+':',label,ok?`${T.no}: ${r.id}`:'',`${T.nm}: ${o.name}`,`${T.ct}: ${o.contact}`,v('note')&&`${T.nt}: ${v('note')}`].filter(Boolean).join('\n');
 const d=document.createElement('div');d.className='done';d.tabIndex=-1;
 d.innerHTML=`<i class="tick"></i><h3>${ok?T.okh:T.wah}</h3>${ok?`<p>${T.no}: <code>${esc(r.id)}</code></p>`:''}<p>${ok?T.okp:T.net}</p>${bad?`<p class="err">${G.m.upE}</p>`:''}<a class="btn r" href="${esc(G.wa)}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">${T.wa}</a>${ok?`<a class="btn l" href="${G.track}#${esc(r.id)}.${esc(r.key)}">${G.m.track}</a>`:''}`;
 F.hidden=true;D.classList.add('ok');$('#oh').textContent='';D.append(d);D.scrollTop=0;d.focus();if(ok)track('Lead',{content_name:o.pack,currency:G.cur,value:(+x.dataset.u||0)*(x.dataset.q?+Q.value||1:1)})});

// portfolio: show one kind of work
$$('.fil').forEach(n=>n.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',n).forEach(x=>x.setAttribute('aria-pressed',x===b));const k=b.dataset.f;$$('.wg figure',n.parentNode).forEach(f=>f.hidden=!!k&&f.dataset.k!==k)}));

// daylight or dark, remembered on this device
$('.th')?.addEventListener('click',()=>{const t=H.dataset.theme==='light'?'dark':'light';H.dataset.theme=t;try{localStorage.mood=t}catch{}});

// ---- keep it on the phone like an app ----
{const bn=H.lang==='bn',ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone,phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<700,get=k=>{try{return localStorage[k]}catch{}},set=(k,v)=>{try{localStorage[k]=v}catch{}};let ask=null;
 const how=()=>{const D=document.createElement('dialog'),fb=/FBAN|FBAV|Instagram/.test(ua),li=(fb?(bn?['উপরের ⋯ বা ⋮ চাপুন।',ios?'“Open in Safari” বাছুন।':'“Open in Chrome” বাছুন।','সেখানে আবার এই বোতাম চাপুন।']:['Press ⋯ or ⋮ at the top.',ios?'Choose “Open in Safari”.':'Choose “Open in Chrome”.','Press this button again there.']):ios?(bn?['Safari-তে নিচের শেয়ার বোতাম <svg viewBox="0 0 24 24"><path d="M12 15V4M8 7.500 12 3.500l4 4M7 11H5.500v9.500h13V11H17"/></svg> চাপুন।','তালিকা থেকে “Add to Home Screen” বাছুন।','উপরে “Add” চাপুন।']:['In Safari press the share button <svg viewBox="0 0 24 24"><path d="M12 15V4M8 7.500 12 3.500l4 4M7 11H5.500v9.500h13V11H17"/></svg>.','Choose “Add to Home Screen”.','Press “Add”.']):(bn?['Chrome-এ উপরের ডানে ⋮ চাপুন।','“Add to Home screen” বা “Install app” বাছুন।','“Install” চাপুন।']:['In Chrome press ⋮ at the top right.','Choose “Add to Home screen” or “Install app”.','Press “Install”.']));
  D.className='inst';D.innerHTML=`<img src="/img/icon.png" alt="" width="72" height="72"><h2>${bn?'ফোনে অ্যাপ হিসেবে রাখুন':'Keep it on your phone as an app'}</h2><ol>${li.map(x=>`<li><span>${x}</span></li>`).join('')}</ol><button type="button" class="btn r">${bn?'বুঝেছি':'Got it'}</button>`;D.querySelector('button').onclick=()=>D.close();D.onclose=()=>D.remove();document.body.append(D);D.showModal()};
 const go=async()=>{if(ask){const a=ask;ask=null;a.prompt();await a.userChoice.catch(()=>{});hide()}else how()};let bar;const hide=()=>{bar?.remove();bar=null};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});addEventListener('appinstalled',()=>{set('inst','9999999999999');hide()});
 if(app)H.classList.add('sa');
 if(phone&&!app&&!window.DMApp){const b=document.createElement('button');b.type='button';b.className='btn r instb';b.textContent=bn?'ফোনে অ্যাপ রাখুন':'Get the app';b.onclick=go;document.querySelector('.mfoot')?.prepend(b);
  if(document.querySelector('.apb')&&!(+get('inst')>Date.now()))setTimeout(()=>{bar=document.createElement('div');bar.className='instbar';bar.innerHTML=`<img src="/img/icon.png" alt="" width="40" height="40"><b>${bn?'ফোনে অ্যাপ হিসেবে রাখুন':'Keep it as an app'}</b><button type="button" class="btn r">${bn?'রাখুন':'Install'}</button><button type="button" class="x" aria-label="${bn?'বন্ধ করুন':'Close'}">✕</button>`;const [y,x]=bar.querySelectorAll('button');y.onclick=go;x.onclick=()=>{set('inst',Date.now()+14*864e5);hide()};document.body.append(bar)},9000)}
 // Chrome's "Desktop site" setting makes every page tiny on a phone
 if(phone&&innerWidth>820&&innerWidth>Math.min(screen.width,screen.height)*1.8){const d=document.createElement('div');d.className='dsk';d.innerHTML=`<b>${bn?'লেখা ছোট আর এলোমেলো লাগছে?':'Is everything tiny?'}</b><span>${bn?'ব্রাউজারের ⋮ মেনু থেকে “Desktop site” এর টিক তুলে দিন।':'Open the browser’s ⋮ menu and untick “Desktop site”.'}</span>`;document.body.prepend(d)}}
const burger=$('.burger'),menu=$('#menu');
const toggle=v=>{H.classList.toggle('open',v);burger.setAttribute('aria-expanded',v);menu.inert=!v};
burger.onclick=()=>toggle(!H.classList.contains('open'));menu.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&H.classList.contains('open')){toggle(false);burger.focus()}});
}
