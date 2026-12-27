{
// Shared by every public page. Packages come from the page, then from /api/content if the owner has changed them.
const L=document.documentElement.lang==='bn'?'bn':'en',CUR=L==='bn'?'bdt':'usd';
const T={en:{pick:'Choose this package',best:'Recommended',days:n=>`Delivered in ${n} days`,mon:'/ month',monl:'Renews only if you ask',b:'Before',a:'After',drag:'Drag to compare before and after',custom:'Something else (get a quote)',sample:'Free sample edit, one photo',free:'Free',quote:'Quote',need:'Please add your name and a WhatsApp number or email.',bad:'That email or number does not look right.',busy:'Sending…',send:'Send order',net:'We could not save the order. Send it on WhatsApp instead: everything you typed is already in the message.',okh:'Order received',okp:'Send the message below on WhatsApp so we can talk about your files right away. You pay only after we confirm the price and date.',no:'Order number',wa:'Continue on WhatsApp',wah:'One more step',msg:'Hello Design Masters, I want to order',nm:'Name',ct:'Contact',fl:'Files',nt:'Details',py:'Payment'},
bn:{pick:'এই প্যাকেজ নিন',best:'আমাদের পরামর্শ',days:n=>`${bn(n)} দিনে ডেলিভারি`,mon:'/ মাস',monl:'পরের মাস শুধু আপনি চাইলে',b:'আগে',a:'পরে',drag:'টেনে আগের ও পরের ছবি দেখুন',custom:'অন্য কিছু (দাম জানতে চাই)',sample:'ফ্রি স্যাম্পল, একটি ছবি',free:'ফ্রি',quote:'আলোচনা',need:'আপনার নাম আর মোবাইল নম্বর বা ইমেইল দিন।',bad:'নম্বর বা ইমেইলটি ঠিক মনে হচ্ছে না।',busy:'পাঠানো হচ্ছে…',send:'অর্ডার পাঠান',net:'অর্ডারটি জমা হয়নি। WhatsApp-এ পাঠিয়ে দিন, আপনার লেখা সবকিছু মেসেজে আছে।',okh:'অর্ডার পেয়েছি',okp:'নিচের মেসেজটি WhatsApp-এ পাঠান, তাহলে এখনই ছবি নিয়ে কথা বলা যাবে। দাম ও তারিখ নিশ্চিত হওয়ার পরেই টাকা দেবেন।',no:'অর্ডার নম্বর',wa:'WhatsApp-এ চালিয়ে যান',wah:'আর একটি ধাপ',msg:'আসসালামু আলাইকুম Design Masters, আমি অর্ডার করতে চাই',nm:'নাম',ct:'যোগাযোগ',fl:'ফাইল',nt:'বিস্তারিত',py:'পেমেন্ট'}}[L];
function bn(n){return String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])}
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=p=>{const n=Number(p[CUR]).toLocaleString('en-US');return L==='bn'?'৳\u2009'+bn(n):'$'+n};
let C=JSON.parse($('#content').textContent),cur=C.services[0].id;
const find=id=>{for(const s of C.services)for(const p of s.packs)if(p.id===id)return {s,p}};
const https=u=>/^https:\/\//.test(u||'')?u:'';

// before / after
$$('.wipe').forEach((w,i)=>{
 w.insertAdjacentHTML('beforeend',`<i></i><span class="lb">${T.b}</span><span class="la">${T.a}</span><input type="range" min="0" max="100" value="38" aria-label="${T.drag}">`);
 const r=$('input',w),set=v=>w.style.setProperty('--x',v+'%');let own=false;
 r.oninput=()=>{own=true;set(r.value)};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const t0=performance.now()+300+i*120;(function f(t){if(own)return;const k=Math.min(1,Math.max(0,(t-t0)/2400));const v=38+34*Math.sin(k*Math.PI*2)*(1-k*.35);set(v);r.value=v;if(k<1)requestAnimationFrame(f)})(t0)},{threshold:.45}).observe(w)});

function cards(){const box=$('#cards');if(!box)return;const only=box.dataset.only,list=only?C.services.filter(s=>only.split(',').includes(s.id)):C.services;
 if(!list.some(s=>s.id===cur))cur=(list[0]||C.services[0]).id;const s=C.services.find(x=>x.id===cur);
 $('#tabs').innerHTML=list.map(x=>`<button role="tab" aria-selected="${x.id===cur}" data-s="${esc(x.id)}">${esc(x[L].name)}</button>`).join('');
 $('#sline').textContent=s[L].line;
 box.innerHTML=s.packs.map(p=>`<article class="card ${p.top?'top1':''}"><h3 data-t="${T.best}">${esc(p[L].name)}</h3><p class="q">${esc(p[L].qty)}</p><p class="p">${esc(money(p))}${s.monthly?`<small>${T.mon}</small>`:''}</p><p class="d">${s.monthly?T.monl:esc(T.days(p.days))}</p><ul>${p[L].items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul><button class="btn ${p.top?'w':'l'}" data-p="${esc(p.id)}">${T.pick}</button></article>`).join('')}
function form(){const f=$('#pack');if(!f)return;const v=f.value||f.dataset.first||'';
 f.innerHTML=(C.settings.sample?`<option value="sample">${T.sample}</option>`:'')+C.services.map(s=>`<optgroup label="${esc(s[L].name)}">${s.packs.map(p=>`<option value="${esc(p.id)}">${esc(p[L].name)}, ${esc(p[L].qty)}: ${esc(money(p))}</option>`).join('')}</optgroup>`).join('')+`<option value="custom">${T.custom}</option>`;
 f.value=v;if(!f.value)f.value=find('p1')?'p1':'custom';
 const w=$('#pay'),pv=w.value;w.innerHTML=C.settings.pay[L].map(x=>`<option>${esc(x)}</option>`).join('');if(pv)w.value=pv;total()}
function total(){const v=$('#pack').value,x=find(v);$('#total').textContent=x?money(x.p)+(x.s.monthly?' '+T.mon:''):v==='sample'?T.free:T.quote}
function links(){const s=C.settings,wa='https://wa.me/'+String(s.whatsapp).replace(/\D/g,'');
 $$('[data-l]').forEach(a=>{const k=a.dataset.l,u=k==='wa'?wa+'?text='+encodeURIComponent(T.msg.replace(/,? (I want|আমি অর্ডার).*/,'!')):k==='mail'?'mailto:'+s.email:k==='tel'?'tel:'+s.phone.replace(/[^\d+]/g,''):https(s[k]);a.hidden=!u;if(u)a.href=u});
 $$('[data-v]').forEach(e=>{e.textContent=e.dataset.v==='phone'&&L==='bn'?s.phone.replace('+880 ','0'):s[e.dataset.v]});
 $$('[data-sample]').forEach(e=>e.hidden=!s.sample);
 $$('[data-pays]').forEach(e=>e.textContent=s.pay[L].join(', '))}
function foot(){const u=$('#fserv');if(u)u.innerHTML=C.services.map(s=>`<li><a href="${document.documentElement.dataset.page==='privacy'?'/#packages':'#packages'}" data-go="${esc(s.id)}">${esc(s[L].name)}</a></li>`).join('')}
function draw(){cards();form();links();foot()}
draw();
function track(n,d){try{window.fbq&&fbq('track',n,d)}catch{}}
let px=false;
function pixel(){const id=String(C.settings.pixel||'');if(px||!/^\d{8,20}$/.test(id)||!/^https?:$/.test(location.protocol)||document.documentElement.dataset.preview)return;px=true;
 const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
 const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(s);fbq('init',id);fbq('track','PageView')}

document.addEventListener('click',e=>{const s=e.target.closest('[data-s]');if(s){cur=s.dataset.s;cards();$('#cards').classList.add('swap');$(`[data-s="${CSS.escape(cur)}"]`)?.focus();return}
 const g=e.target.closest('[data-go]');if(g&&$('#cards')){cur=g.dataset.go;cards()}
 const p=e.target.closest('[data-p]');if(p){e.preventDefault();$('#pack').value=p.dataset.p;total();$('#order').scrollIntoView();track('InitiateCheckout',{content_ids:[p.dataset.p]});setTimeout(()=>$('#name')?.focus({preventScroll:true}),700);return}
 if(e.target.closest('[data-l=wa],[data-l=messenger],[data-l=tel]'))track('Contact')});
$('#pack')?.addEventListener('change',total);

const F=$('#form');
F?.addEventListener('submit',async e=>{e.preventDefault();const err=$('#err'),b=$('#go'),v=k=>$('#'+k).value.trim();err.textContent='';
 const o={pack:v('pack'),name:v('name'),contact:v('contact'),files:v('files'),note:v('note'),pay:v('pay'),lang:L,site:$('#site').value,from:document.documentElement.dataset.page};
 if(!o.name||!o.contact){err.textContent=T.need;return}
 if(!/^\S+@\S+\.\S+$/.test(o.contact)&&(o.contact.match(/[\d০-৯]/g)||[]).length<8){err.textContent=T.bad;return}
 b.disabled=true;b.textContent=T.busy;let r=null;
 try{const a=new AbortController();setTimeout(()=>a.abort(),12000);const q=await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),signal:a.signal});if(q.ok)r=await q.json()}catch{}
 b.disabled=false;b.textContent=T.send;const ok=!!(r&&r.id),x=find(o.pack);
 const label=x?`${x.s[L].name}: ${x.p[L].name}, ${x.p[L].qty} (${money(x.p)}${x.s.monthly?' '+T.mon:''})`:o.pack==='sample'?T.sample:T.custom;
 const m=[T.msg+':',label,ok?`${T.no}: ${r.id}`:'',`${T.nm}: ${o.name}`,`${T.ct}: ${o.contact}`,o.files&&`${T.fl}: ${o.files}`,o.note&&`${T.nt}: ${o.note}`,o.pack!=='sample'&&`${T.py}: ${o.pay}`].filter(Boolean).join('\n');
 const d=document.createElement('div');d.className='done';d.tabIndex=-1;
 d.innerHTML=`<h3>${ok?T.okh:T.wah}</h3>${ok?`<p>${T.no}: <code>${esc(r.id)}</code></p>`:''}<p>${ok?T.okp:T.net}</p><a class="btn r" href="https://wa.me/${String(C.settings.whatsapp).replace(/\D/g,'')}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">${T.wa}</a>`;
 F.replaceWith(d);d.focus();if(ok)track('Lead',{content_name:o.pack,currency:CUR.toUpperCase(),value:x?x.p[CUR]:0})});

// motion: headline lines rise, sections open as they arrive, header follows the scroll
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,H=document.documentElement;
$$('h1,h2').forEach(h=>{if(calm||h.closest('.legal'))return;const w=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',h.textContent.trim());h.innerHTML=w.map((x,i)=>`<span class="ln" aria-hidden="true"><span style="--i:${i}">${esc(x)}</span></span>`).join(' ')});
if(!calm){const o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 $$('h1,h2,.lead,.hero p,.hero .cta,.work figure,.steps li,.who img,.who p,.order form,.ways a,.faq details,.last p,.last .cta,.fg>div,.cards').forEach(e=>{if(!/^H[12]$/.test(e.tagName))e.classList.add('rise');o.observe(e)});
 $$('.work .row,.steps ol,.ways,.faq .list,.fg').forEach(r=>[...r.children].forEach((c,i)=>c.style.setProperty('--d',i*90+'ms')))}
const intro=$('.intro');if(intro){let seen=calm;try{seen=seen||sessionStorage.dm==='1';sessionStorage.dm='1'}catch{}if(seen)intro.remove();else{H.classList.add('opening');setTimeout(()=>H.classList.remove('opening'),1500);setTimeout(()=>intro.remove(),2700)}}
const top=$('.top'),burger=$('.burger'),menu=$('#menu');let y0=0;
addEventListener('scroll',()=>{const y=scrollY;top.classList.toggle('slim',y>40);top.classList.toggle('away',y>500&&y>y0+4&&!H.classList.contains('open'));if(Math.abs(y-y0)>4)y0=y},{passive:true});
const toggle=v=>{H.classList.toggle('open',v);burger.setAttribute('aria-expanded',v);menu.inert=!v};
burger.onclick=()=>toggle(!H.classList.contains('open'));menu.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&H.classList.contains('open')){toggle(false);burger.focus()}});

pixel();
if(!document.documentElement.dataset.preview)fetch('/api/content').then(r=>r.ok?r.json():null).then(d=>{if(d?.services?.length&&d.updated!==C.updated){C=d;draw()}pixel()}).catch(()=>{});
}
