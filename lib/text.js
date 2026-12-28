// Every text on the site, and what the owner changed in the panel (site document, field "txt").
// A key is language.place, for example bn.s.ad.h. Lists of question and answer are kept whole.
import {S,P} from './copy.js';import {M,N} from './more.js';
const pairs=v=>Array.isArray(v)&&v.length>0&&v.every(x=>Array.isArray(x)&&x.length==2&&x.every(y=>typeof y=='string'));
const put=(v,o)=>v.replace(/\r/g,'').replace(/\n+/g,/<br>/.test(o)?'<br>':' ');
const over=(o,k,t)=>{
 if(typeof o=='string')return t[k]?put(t[k],/\.s\.ad\.h$/.test(k)?'<br>':o):o;
 if(typeof o=='function')return t[k]?(...a)=>put(t[k],'').replace(/\{([abc])\}/g,(_,q)=>a['abc'.indexOf(q)]??''):o;
 if(Array.isArray(o)&&(pairs(o)||!o.length))return Array.isArray(t[k])?t[k].map(x=>x.map(y=>put(y,''))):o;
 if(Array.isArray(o))return o.map((v,i)=>over(v,k+'.'+i,t));
 if(o&&typeof o=='object')return Object.fromEntries(Object.entries(o).map(([x,v])=>[x,over(v,k+'.'+x,t)]));
 return o};
const slugOf=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
/** Pages for services: the written ones, plus a plain page for every service the owner added. */
export function pagesOf(c){const r={...P},used=new Set(Object.values(P).map(x=>x.slug));
 for(const v of c.services)if(!r[v.id]){let slug=slugOf(v.en.name)||v.id;if(used.has(slug))slug+='-'+v.id;used.add(slug);r[v.id]={slug,...Object.fromEntries(['en','bn'].map(l=>[l,{title:v[l].name+' | Design Masters',desc:v[l].line||v[l].name,h:v[l].name,p:v[l].line,pts:[],faq:[]}]))}}return r}
let memo={};
export function words(c,y){if(memo.c===c&&memo.y===y)return memo.v;const t=y?.txt||{},P1=pagesOf(c),v={S:{},M:{},P:{},N:{}};
 for(const l of ['en','bn']){v.S[l]=over(S[l],l+'.s',t);v.M[l]=over(M[l],l+'.m',t)}
 for(const k in P1){v.P[k]={slug:P1[k].slug};for(const l of ['en','bn'])v.P[k][l]=over(P1[k][l],`${l}.p.${k}`,t)}
 for(const k in N){v.N[k]={...N[k]};for(const l of ['en','bn'])v.N[k][l]=over(N[k][l],`${l}.n.${k}`,t)}
 memo={c,y,v};return v}
// Texts the pages no longer use, or that have their own place in the panel.
const SKIP=/^(s\.(cur|lang|title|desc|gRead|marq|how|howH|who|whoB|whoH|js\.send)|m\.calcB)(\.|$)/;
const G=[['বুস্ট পেজ (/bd ও /start)',/^s\.ad\./],['প্রথম পাতা',/^(s\.(hero[BS]|work[HP]|last[HPW])|m\.(sv[HP]|moreS|vid[HB]|revH))$/],['প্যাকেজ ও দাম',/^(s\.(pack[HP]|ownB?|more|pick|best|monl?|days)|m\.(from|perD|quoteS|ask[HPB]|rate[HPB]|calc[HPNGD]\w*|quarter))$/],['অর্ডার ফর্ম',/^(s\.(ord[HP]|payH|f\..*|sample|custom|free|quote|mail|js\..*|hi)|m\.(qty|code\w*|up[SB]?))$/],['সাধারণ প্রশ্ন',/^s\.faqH?$/],['কাজের নমুনা',/^(s\.(b|a|drag)|m\.(all|allW|demo|wk.))$/],['অফার',/^m\.(use|off|till)$/],['গাইড ও টিপস',/^s\.(g[A-Z]\w*|dayH)$/],['ফেসবুক থেকে আসা পোস্ট',/^m\.(new.|kinds\..*)$/],['আমাদের সম্পর্কে',/^(m\.ab.|s\.whoA)$/],['অর্ডারের খবর (কাস্টমারের পাতা)',/^m\.t(r.|j\..*)$/],['ছবি রিসাইজ টুল',/^m\.tl\w+/],['দাওয়াত কার্ড',/^m\.iv/],['প্রাইভেসি পলিসি',/^s\.priv./],['পাতা না পেলে',/^s\.nf.$/]];
const LB={nav:'মেনুতে নাম',title:'Google-এ শিরোনাম',desc:'Google-এ বিবরণ',h:'বড় শিরোনাম',p:'শিরোনামের নিচের লেখা',pts:'পয়েন্ট',faq:'প্রশ্ন ও উত্তর'};
const show=s=>s.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'').replace(/\u200A/g,'');
/** The list the panel shows: {k, g, t, en, bn}. en and bn are the original texts. */
export function catalog(c){const out=[],one=(k,g,t,a,b)=>{if(a===undefined||b===undefined||SKIP.test(k))return;
  if(typeof a=='string'){if(a||b)out.push({k,g,t,en:show(a),bn:show(b)})}
  else if(typeof a=='function'){try{out.push({k,g,t:'{a} এর জায়গায় সংখ্যা বা দাম নিজে বসে',en:show(String(a('{a}','{b}'))),bn:show(String(b('{a}','{b}')))})}catch{}}
  else if(Array.isArray(a)&&(pairs(a)||!a.length))out.push({k,g,t,list:1,en:a.map(x=>x.map(show)),bn:b.map(x=>x.map(show))});
  else for(const q of Object.keys(a))one(k+'.'+q,g,t,a[q],b[q])};
 for(const [p,A,B] of [['s',S.en,S.bn],['m',M.en,M.bn]]){const top=(o,q,k)=>{for(const z of Object.keys(o)){const kk=k+'.'+z,v=o[z];if(v&&typeof v=='object'&&!Array.isArray(v)){top(v,q[z]||{},kk);continue}one(kk,(G.find(x=>x[1].test(kk))||['মেনু ও ফুটার'])[0],'',v,q[z])}};top(A,B,p)}
 const PP=pagesOf(c);for(const v of c.services)for(const z of ['h','p','pts','faq','title','desc'])one(`p.${v.id}.${z}`,'সেবার পাতা: '+v.bn.name,LB[z],PP[v.id].en[z],PP[v.id].bn[z]);
 for(const k in N)for(const z of ['nav','h','p','pts','faq','title','desc'])one(`n.${k}.${z}`,'শপের পাতা: '+N[k].bn.nav,LB[z],N[k].en[z],N[k].bn[z]);
 const order=['মেনু ও ফুটার',...G.map(x=>x[0])],ix=g=>{const i=order.indexOf(g);return i<0?99:i};return out.map((x,i)=>[x,i]).sort((a,b)=>ix(a[0].g)-ix(b[0].g)||a[1]-b[1]).map(x=>x[0])}
