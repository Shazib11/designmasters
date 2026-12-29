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
const kind=k=>{$$('[data-pc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pc===k));$$('.tabs [data-k]').forEach(b=>{b.hidden=b.dataset.k!==k})};
const tab=(id,focus)=>{const t=$('.tabs [data-s="'+id+'"]');if(t&&$('[data-pc]'))kind(t.dataset.k);$$('[data-s]').forEach(b=>{const on=b.dataset.s===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});$$('.panel').forEach(p=>{p.hidden=p.id!=='s-'+id})};
$('.tabs')?.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const b=$$('.tabs [data-s]:not([hidden])'),i=b.findIndex(x=>x.ariaSelected==='true'||x.getAttribute('aria-selected')==='true');tab(b[(i+d+b.length)%b.length].dataset.s,true)});
const F=$('#form'),K=$('#pack'),opt=()=>K.selectedOptions[0],Q=$('#qty'),bnp=G.lang==='bn',num=v=>String(v),cash=v=>num(G.cur==='BDT'?Math.round(v).toLocaleString('en-US')+(bnp?' টাকা':' BDT'):'$'+(Math.round(v*100)/100).toLocaleString('en-US'));let off=null,asked='';const total=()=>{const o=opt(),q=o?.dataset.q?Math.max(1,Math.min(1e4,Math.round(+Q.value)||1)):1,u=+o?.dataset.u||0;$('#ql').hidden=!o?.dataset.q;const m=o?.dataset.m||'',tail=m.includes(' / ')?m.slice(m.indexOf(' / ')):'';$('#total').innerHTML=off&&u?`<s>${esc(cash(u*q))}</s>${esc(cash(G.cur==='BDT'?Math.round(u*q*(100-off.pct)/100):u*q*(100-off.pct)/100))}${tail}`:esc(o?.dataset.q?cash(u*q):m)};
if(K){const has=v=>[...K.options].some(o=>o.value===v),was=has(K.dataset.first)?K.dataset.first:'custom';K.value=was;total();K.onchange=total;Q.oninput=total}
document.addEventListener('click',e=>{const c=e.target.closest('[data-c]'),p=e.target.closest('[data-pc]');if(c){$$('[data-c]').forEach(b=>b.setAttribute('aria-selected',b===c));$$('.cp').forEach(x=>{x.hidden=x.id!=='cp-'+c.dataset.c})}if(p)tab($$('.tabs [data-k="'+p.dataset.pc+'"]')[0].dataset.s)});
document.addEventListener('click',e=>{const s=e.target.closest('[data-s]');if(s){tab(s.dataset.s,true);return}
 const k=e.target.closest('[data-code]');if(k&&K){$('#code').value=k.dataset.code;code();$('#order').scrollIntoView();return}
 const v=e.target.closest('[data-v]');if(v){const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+v.dataset.v+'?autoplay=1&rel=0';f.allow='autoplay; fullscreen';f.title='Video';v.replaceWith(f);return}
 const p=e.target.closest('[data-p]');if(p&&K){e.preventDefault();K.value=p.dataset.p;asked=p.dataset.n||'';if(asked&&!$('#note').value)$('#note').value=asked+': ';total();$('#order').scrollIntoView();track('InitiateCheckout',{content_ids:[p.dataset.p]});setTimeout(()=>$('#name')?.focus({preventScroll:true}),800);return}
 if(e.target.closest('[data-c]'))track('Contact')});

// photos, offer code and the calculator
let pics=[];const list=()=>{$('#picl').innerHTML=pics.map((f,i)=>`<li>${esc(f.name)}<button type="button" data-rm="${i}" aria-label="${bnp?'সরান':'Remove'}">✕</button></li>`).join('')};
if(F){$('#pics').onchange=e=>{const add=[...e.target.files];const big=add.some(f=>f.size>15e6);pics=pics.concat(add.filter(f=>f.size<=15e6)).slice(0,10);e.target.value='';list();$('#err').textContent=big?G.m.big:''};$('#picl').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){pics.splice(+b.dataset.rm,1);list()}}}
async function code(){const v=$('#code').value.trim(),m=$('#codem');off=null;m.textContent='';if(v)try{const r=await fetch('/api/coupon?code='+encodeURIComponent(v));if(r.ok){off=await r.json();m.textContent=G.m.codeOk.replace('#',num(off.pct))}else m.textContent=bnp?'কোডটি চালু নেই':'This code is not active'}catch{}total()}
if($('#codeb')){$('#codeb').onclick=code;$('#code').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();code()}}}
const cn=$('#cn');if(cn){let mix='';const run=()=>{const L=G.calc[$('#cs').value],n=Math.min(5000,Math.max(0,Math.round(+cn.value)||0));if(!L||!n){$('#cp').textContent=$('#cl').textContent='';return}
  const best=[0],from=[-1];for(let i=1;i<=n;i++){best[i]=1/0;L.forEach(([c,p],j)=>{const v=best[Math.max(0,i-c)]+p;if(v<best[i]){best[i]=v;from[i]=j}})}
  const use={};let i=n,d=0;while(i>0){const j=from[i];use[j]=(use[j]||0)+1;d+=L[j][2];i-=L[j][0]}mix=Object.entries(use).sort((a,b)=>b[0]-a[0]).map(([j,k])=>`${num(k)} × ${L[j][3]}`).join(' + ');$('#cp').textContent=cash(best[n]);$('#cl').textContent=mix+', '+G.m.calcD.replace('#',num(d))};
 cn.oninput=run;const cs=$('#cs');cs.onchange=run;run();$('#cg').onclick=()=>{const L=G.calc[cs.value],one=Object.keys(G.calc).length&&/^[1১] × /.test(mix)&&!mix.includes('+')?[...K.options].find(o=>o.dataset.n?.includes(mix.slice(4)+',')&&o.dataset.u):null;K.value=one?one.value:'custom';$('#note').value=(cs.selectedOptions?.[0]?.textContent||'')+' '+num(cn.value)+(bnp?'টি ছবি: ':' photos: ')+mix+' = '+$('#cp').textContent;total();$('#order').scrollIntoView()}}

F?.addEventListener('submit',async e=>{e.preventDefault();const err=$('#err'),b=$('#go'),v=k=>$('#'+k).value.trim();err.textContent='';
 const o={pack:v('pack'),name:v('name'),contact:v('contact'),files:v('files'),note:v('note'),pay:v('pay'),qty:+Q.value||1,code:off?off.code:'',lang:G.lang,site:$('#site').value,from:H.dataset.page};
 if(!o.name||!o.contact){err.textContent=T.need;return}
 if(!/^\S+@\S+\.\S+$/.test(o.contact)&&(o.contact.match(/[\d০-৯]/g)||[]).length<8){err.textContent=T.bad;return}
 b.disabled=true;b.textContent=T.busy;let r=null;
 try{const a=new AbortController();setTimeout(()=>a.abort(),12000);const q=await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),signal:a.signal});r=await q.json();if(!q.ok){if(['first','code'].includes(r.e)){off=null;total();b.disabled=false;b.textContent=T.send;err.textContent=r.e==='first'?(bnp?'এই অফার শুধু প্রথম অর্ডারে। কোড ছাড়া পাঠান।':'This offer is for a first order only. Send again without the code.'):(bnp?'কোডটি চালু নেই':'This code is not active');return}r=null}}catch{}
 let bad=0;if(r?.id)for(const [i,f] of pics.entries()){b.textContent=`${G.m.up} ${num(i+1)}/${num(pics.length)}`;try{const q=await fetch(`/api/upload?id=${r.id}&name=${encodeURIComponent(f.name)}`,{method:'POST',headers:{'x-order-key':r.key},body:f});if(!q.ok)bad++}catch{bad++}}
 b.disabled=false;b.textContent=T.send;const ok=!!(r&&r.id),x=opt(),label=x.dataset.n?`${x.dataset.n} (${x.dataset.m})`:x.textContent;
 const m=[T.msg+':',label,ok?`${T.no}: ${r.id}`:'',`${T.nm}: ${o.name}`,`${T.ct}: ${o.contact}`,o.files&&`${T.fl}: ${o.files}`,o.note&&`${T.nt}: ${o.note}`,o.pack!=='sample'&&`${T.py}: ${o.pay}`].filter(Boolean).join('\n');
 const d=document.createElement('div');d.className='done';d.tabIndex=-1;
 d.innerHTML=`<h3>${ok?T.okh:T.wah}</h3>${ok?`<p>${T.no}: <code>${esc(r.id)}</code></p>`:''}<p>${ok?T.okp:T.net}</p>${bad?`<p class="err">${G.m.upE}</p>`:''}<a class="btn r" href="${esc(G.wa)}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">${T.wa}</a>${ok?`<a class="btn l" href="${G.track}#${esc(r.id)}.${esc(r.key)}">${G.m.track}</a>`:''}`;
 F.replaceWith(d);d.focus();if(ok)track('Lead',{content_name:o.pack,currency:G.cur,value:(+x.dataset.u||0)*(x.dataset.q?+Q.value||1:1)})});

// portfolio: show one kind of work
$$('.fil').forEach(n=>n.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',n).forEach(x=>x.setAttribute('aria-pressed',x===b));const k=b.dataset.f;$$('.wg figure',n.parentNode).forEach(f=>f.hidden=!!k&&f.dataset.k!==k)}));

// daylight or dark, remembered on this device
$('.th')?.addEventListener('click',()=>{const t=H.dataset.theme==='light'?'dark':'light';H.dataset.theme=t;try{localStorage.mood=t}catch{}});

const burger=$('.burger'),menu=$('#menu');
const toggle=v=>{H.classList.toggle('open',v);burger.setAttribute('aria-expanded',v);menu.inert=!v};
burger.onclick=()=>toggle(!H.classList.contains('open'));menu.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&H.classList.contains('open')){toggle(false);burger.focus()}});
}
