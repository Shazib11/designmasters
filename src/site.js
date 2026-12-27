{
// Prices, texts and packages are already in the page. This file adds the order form and the motion.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const G=JSON.parse($('#cfg').textContent),T=G.t,H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||H.classList.contains('still'),fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(calm)H.classList.add('still');

// before / after
$$('.wipe').forEach((w,i)=>{const r=$('input',w),set=v=>w.style.setProperty('--x',v+'%');let own=false;r.oninput=()=>{own=true;set(r.value)};if(calm)return;
 new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const t0=performance.now()+(H.classList.contains('opening')?1500:300)+(i%3)*140;(function f(t){if(own)return;const k=Math.min(1,Math.max(0,(t-t0)/2600)),v=38+34*Math.sin(k*Math.PI*2)*(1-k*.35);set(v);r.value=v;if(k<1)requestAnimationFrame(f)})(t0)},{threshold:.4}).observe(w)});

// ad measurement, only when the owner has set a Pixel
function track(n,d){try{window.fbq&&fbq('track',n,d)}catch{}}
if(G.pixel&&!H.dataset.preview){const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
 const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(s);fbq('init',G.pixel);fbq('track','PageView')}

// package tabs
const tab=(id,focus)=>{$$('[data-s]').forEach(b=>{const on=b.dataset.s===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});$$('.panel').forEach(p=>{p.hidden=p.id!=='s-'+id;if(!p.hidden)$('.cards',p).classList.add('swap','on')})};
$('.tabs')?.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const b=$$('[data-s]'),i=b.findIndex(x=>x.ariaSelected==='true'||x.getAttribute('aria-selected')==='true');tab(b[(i+d+b.length)%b.length].dataset.s,true)});
const F=$('#form'),K=$('#pack'),opt=()=>K.selectedOptions[0],Q=$('#qty'),bnp=G.lang==='bn',num=v=>bnp?String(v).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]):String(v),cash=v=>num(G.cur==='BDT'?'৳\u200A'+Math.round(v).toLocaleString('en-US'):'$'+(Math.round(v*100)/100).toLocaleString('en-US'));let off=null,asked='';const total=()=>{const o=opt(),q=o?.dataset.q?Math.max(1,Math.min(1e4,Math.round(+Q.value)||1)):1,u=+o?.dataset.u||0;$('#ql').hidden=!o?.dataset.q;const m=o?.dataset.m||'',tail=m.includes(' / ')?m.slice(m.indexOf(' / ')):'';$('#total').innerHTML=off&&u?`<s>${esc(cash(u*q))}</s>${esc(cash(G.cur==='BDT'?Math.round(u*q*(100-off.pct)/100):u*q*(100-off.pct)/100))}${tail}`:esc(o?.dataset.q?cash(u*q):m)};
if(K){const has=v=>[...K.options].some(o=>o.value===v),was=has(K.dataset.first)?K.dataset.first:'custom';K.value=was;total();K.onchange=total;Q.oninput=total}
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

// ---- motion ----
const split=(h,c)=>{const t=h.textContent.trim(),w=t.split(/\s+/);h.setAttribute('aria-label',t);h.setAttribute('role',/^H/.test(h.tagName)?'heading':'paragraph');if(/^H/.test(h.tagName))h.setAttribute('aria-level',h.tagName[1]);h.innerHTML=w.map((x,i)=>c(esc(x),i)).join(' ')};
if(!calm){
 $$('h1,.work h2,.packs h2,.steps h2,.who h2,.gh h2,.svs h2,.ivs h2,.rev h2,.vid h2,.order h2,.faq h2,.last h2').forEach(h=>split(h,(x,i)=>`<span class="ln" aria-hidden="true"><span style="--i:${i}">${x}</span></span>`));
 $$('.lit').forEach(h=>split(h,x=>`<span class="lw" aria-hidden="true">${x}</span>`));
 const o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 $$('h1,h2,.lead,.hero p,.hero .cta,.ph1 p,.work figure,.steps li,.who .btn,.order form,.ways a,.faq details,.last p,.last .cta,.fg>div,.cards,.gc,.sv,.rl figure,.calc,.rates,.bigw,.day,.pts>.in>div,.body>*').forEach(e=>{if(!$('.ln',e)||!/^H/.test(e.tagName))e.classList.add('rise');o.observe(e)});
 {const g=$('.who .g');if(g)o.observe(g)}
 $$('.work .row,.steps ol,.ways,.faq .list,.fg,.gl,.sg,.rl,.pts .in').forEach(r=>[...r.children].forEach((c,i)=>c.style.setProperty('--d',Math.min(i,6)*90+'ms')))}
const intro=$('.intro');if(intro){let seen=calm||H.dataset.preview===undefined&&/bot|crawl|spider|lighthouse/i.test(navigator.userAgent);try{seen=seen||sessionStorage.dm==='1';sessionStorage.dm='1'}catch{}if(seen)intro.remove();else{H.classList.add('opening');setTimeout(()=>H.classList.remove('opening'),1500);setTimeout(()=>intro.remove(),2700)}}else H.classList.remove('opening');

// the pen that draws the four steps
const ivr=$('.ivr');if(ivr&&!calm){const c=[...ivr.children];let q=0;const turn=()=>{q=0;const m=ivr.scrollLeft+ivr.clientWidth/2;for(const a of c){const k=Math.max(-1.6,Math.min(1.6,(a.offsetLeft+a.offsetWidth/2-m)/(ivr.clientWidth*.42)));a.style.transform=`perspective(1100px) rotateY(${-k*30}deg) translateZ(${-Math.abs(k)*90}px)`}};ivr.addEventListener('scroll',()=>{q||=requestAnimationFrame(turn)},{passive:true});new ResizeObserver(turn).observe(ivr);
 new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();ivr.scrollTo({left:(ivr.scrollWidth-ivr.clientWidth)*.38,behavior:'smooth'})},{threshold:.4}).observe(ivr)}
const ink=$('.ink'),svg=ink&&$('svg',ink);let len=0,k1;
function lay(){if(!ink)return;const w=ink.clientWidth,h=ink.clientHeight,k0=$('.k0',svg);k1=$('.k1',svg);svg.setAttribute('viewBox',`0 0 ${w} ${h}`);let d;
 if(w>820){const c=w/4;d=`M0 74`;for(let i=0;i<4;i++)d+=` C${c*(i+.3)} ${i%2?128:10} ${c*(i+.62)} ${i%2?118:20} ${c*(i+1)-(i==3?14:0)} 74`}
 else{d='M14 6';const n=Math.max(3,Math.round(h/90));for(let i=0;i<n;i++){const y=h/n;d+=` C${i%2?2:26} ${6+y*(i+.3)} ${i%2?4:24} ${6+y*(i+.7)} 14 ${Math.min(h-4,6+y*(i+1))}`}}
 k0.setAttribute('d',d);k1.setAttribute('d',d);len=k1.getTotalLength();k1.style.strokeDasharray=len;draw()}
function draw(){if(!len)return;const r=ink.getBoundingClientRect(),v=innerHeight,p=calm?1:Math.min(1,Math.max(0,(v*.86-r.top)/(r.height*.55+v*.42)));k1.style.strokeDashoffset=len*(1-p);const a=k1.getPointAtLength(len*p),b=k1.getPointAtLength(Math.max(0,len*p-3));$('.pen',svg).setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.max(-16,Math.min(16,(a.y-b.y)*9))+18})`);$$('li',ink).forEach((l,i)=>l.classList.toggle('done1',p>(i+.35)/4))}
if(ink){new ResizeObserver(lay).observe(ink)}

// words brighten, header follows, ribbon leans with the scroll
const top=$('.top'),burger=$('.burger'),menu=$('#menu'),lit=$$('.lit'),rib=$('.marq div');let y0=0,vel=0,tick=false;
function frame(){tick=false;const y=scrollY,v=innerHeight;top.classList.toggle('slim',y>40);top.classList.toggle('away',y>500&&y>y0+4&&!H.classList.contains('open'));if(calm)return;
 draw();lit.forEach(p=>{const r=p.getBoundingClientRect();if(r.bottom<-50||r.top>v+50)return;const k=(v*.88-r.top)/(v*.42),w=p.children;for(let i=0;i<w.length;i++)w[i].classList.toggle('w1',k>i/w.length)})}
addEventListener('scroll',()=>{const y=scrollY;vel=y-y0;if(!tick){tick=true;requestAnimationFrame(()=>{frame();if(Math.abs(scrollY-y0)>4)y0=scrollY})}if(rib&&!calm){rib.parentNode.style.setProperty('--sk',Math.max(-9,Math.min(9,vel*.25))+'deg');clearTimeout(rib.t);rib.t=setTimeout(()=>rib.parentNode.style.setProperty('--sk','0deg'),120)}},{passive:true});frame();

if(fine&&!calm){
 // cards tilt towards the pointer, buttons lean after it
 document.addEventListener('pointermove',e=>{const c=e.target.closest('.card,.gc,.sv');if(c){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--rx',(.5-y)*5+'deg');c.style.setProperty('--ry',(x-.5)*6+'deg');c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')}
  const b=e.target.closest('.btn,.ic');if(b){const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.12}px ${(e.clientY-r.top-r.height/2)*.2}px`}},{passive:true});
 document.addEventListener('pointerout',e=>{const c=e.target.closest('.card,.gc,.sv'),b=e.target.closest('.btn,.ic');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}if(b&&!b.contains(e.relatedTarget))b.style.translate='0 0'});
 const hero=$('.hero,.ph1');hero?.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--px',(e.clientX/r.width-.5)*2);hero.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*2)},{passive:true})}

const toggle=v=>{H.classList.toggle('open',v);burger.setAttribute('aria-expanded',v);menu.inert=!v};
burger.onclick=()=>toggle(!H.classList.contains('open'));menu.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&H.classList.contains('open')){toggle(false);burger.focus()}});

// 3D comes last, after the page can be read and used
if(H.classList.contains('g3d')&&(document.getElementById('stage')||$('[data-3d]'))){const go=()=>import('/scene.js?'+H.dataset.ver).catch(()=>H.classList.remove('g3d'));document.readyState==='complete'?go():addEventListener('load',go)}
}
