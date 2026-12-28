// Shared by every API route. KV binding: DB. Secret: ADMIN_PASSWORD (12+ characters).
import base from '../../content/default.json';
import feed0 from '../../content/feed.json';
export const json=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
// What the owner saved, or the starting list. Settings added in later versions get their starting value.
export const content=async env=>{const c=env.DB&&await env.DB.get('content',{type:'json',cacheTtl:60});return c?{...c,rates:c.rates||base.rates,settings:{...base.settings,...c.settings}}:base};
export const feed=async env=>(env.DB&&await env.DB.get('feed',{type:'json',cacheTtl:60}))||feed0;
export const PHOTO=/^\/(img\/[a-z0-9-]+\.(webp|jpg|png)|photo\/[a-z0-9]{12,40}\.jpg)$/;
const te=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export async function mac(env,m){const k=await crypto.subtle.importKey('raw',te.encode('dm|'+env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64(await crypto.subtle.sign('HMAC',k,te.encode(m)))}
export async function same(env,a,b){const [x,y]=await Promise.all([mac(env,'c|'+a),mac(env,'c|'+b)]);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0}
export const ready=env=>!!env.DB&&typeof env.ADMIN_PASSWORD=='string'&&env.ADMIN_PASSWORD.length>=12;
// Two kinds of login: the owner (a) and staff (s). Changing or removing the staff password ends every staff login.
const mark=async(env,r)=>r=='s'?(await env.DB.get('staff'))||'':'a';
export async function cookie(env,r='a'){const x=String(Date.now()+14*864e5);return `__Host-dm=${x}.${r}.${await mac(env,'s|'+x+'|'+r+'|'+await mark(env,r))}; Path=/; Max-Age=${14*86400}; HttpOnly; Secure; SameSite=Strict`}
export async function role(req,env){if(!ready(env))return null;const m=(req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-dm=(\d+)\.([as])\.([\w-]+)/);if(!m||+m[1]<Date.now())return null;const k=await mark(env,m[2]);return k&&await same(env,m[3],await mac(env,'s|'+m[1]+'|'+m[2]+'|'+k))?(m[2]=='a'?'admin':'staff'):null}
export const authed=async(req,env)=>await role(req,env)=='admin';
export const sameSite=req=>{const o=req.headers.get('origin');return !!o&&o===new URL(req.url).origin};
// Counts attempts per visitor for 15 minutes.
export async function limit(req,name,max){const C=caches.default,key=new Request(`https://limit.invalid/${name}/`+encodeURIComponent(req.headers.get('cf-connecting-ip')||'x')),h=await C.match(key),n=h?+await h.text():0;return {locked:n>=max,hit:()=>C.put(key,new Response(String(n+1),{headers:{'cache-control':'max-age=900'}}))}}
export const STATUS=['new','confirmed','working','review','delivered','cancelled'];
const txt=(v,n)=>typeof v=='string'?v.trim().slice(0,n):'';
const url=v=>{v=txt(v,300);if(v&&!/^https:\/\/[^\s"'<>]+$/.test(v))throw 'লিংক https:// দিয়ে শুরু হতে হবে: '+v;return v};
const num=(v,max)=>{const n=Number(v);if(!Number.isFinite(n)||n<0||n>max)throw 'দাম বা দিন ঠিক নেই: '+v;return n};
const two=(o,f)=>({en:f(o?.en||{}),bn:f(o?.bn||{})});
// Accepts the bare code or the whole <meta> tag copied from Google or Bing.
const tag=v=>{v=txt(v,300);const m=v.match(/content="([^"]+)"/);v=m?m[1]:v;if(v&&!/^[\w-]{20,100}$/.test(v))throw 'ভেরিফিকেশন কোড ঠিক নেই';return v};
export function cleanFeed(d){
 const seen=new Set(),pic=v=>{v=txt(v,80);if(v&&!PHOTO.test(v))throw 'ছবির ঠিকানা ঠিক নেই';return v};
 const guides=(Array.isArray(d?.guides)?d.guides:[]).slice(0,300).map(g=>{const slug=txt(g.slug,80).toLowerCase();if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))throw 'গাইডের লিংক ইংরেজি ছোট অক্ষর, সংখ্যা ও - দিয়ে লিখুন';if(seen.has(slug))throw 'একই লিংক দুবার আছে: '+slug;seen.add(slug);
  const date=txt(g.date,10);if(!/^20\d\d-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date)))throw 'তারিখ ঠিক নেই: '+slug;const part=o=>{const r={title:txt(o?.title,140),desc:txt(o?.desc,300),body:txt(o?.body,20000)};if(!r.title||!r.body)throw 'গাইডের শিরোনাম ও লেখা দুই ভাষাতেই লাগবে: '+slug;return r};
  return {slug,date,...(/^20\d\d-\d\d-\d\d$/.test(g.mod||'')?{mod:g.mod}:{}),service:txt(g.service,24),img:pic(g.img),en:part(g.en),bn:part(g.bn)}});
 const tips=(Array.isArray(d?.tips)?d.tips:[]).slice(0,400).map(t=>({en:txt(t.en,240),bn:txt(t.bn,240)})).filter(t=>t.en&&t.bn);
 const works=(Array.isArray(d?.works)?d.works:[]).slice(0,200).map(w=>{const r={id:txt(w.id,40),service:txt(w.service,24),before:pic(w.before),after:pic(w.after),en:txt(w.en,100),bn:txt(w.bn,100),...(w.hero?{hero:true}:{}),...(w.demo?{demo:true}:{}),...(w.hide?{hide:true}:{})};if(!r.after)throw 'কাজের "পরে" ছবিটি লাগবে';if(!r.en||!r.bn)throw 'ছবির নাম দুই ভাষাতেই লিখুন';return r});
 return {v:1,updated:new Date().toISOString(),guides,tips,works}}
function more(s){const seen=new Set(),coupons=(Array.isArray(s.coupons)?s.coupons:[]).slice(0,30).map(c=>{const code=txt(c.code,20).toUpperCase(),pct=Number(c.pct),ends=txt(c.ends,10);if(!/^[A-Z0-9]{3,20}$/.test(code))throw 'অফার কোড ইংরেজি অক্ষর ও সংখ্যায় লিখুন, কমপক্ষে ৩টি';if(seen.has(code))throw 'একই কোড দুবার আছে: '+code;seen.add(code);if(!(pct>=1&&pct<=90))throw 'ছাড় ১ থেকে ৯০ শতাংশের মধ্যে দিন: '+code;if(ends&&!/^20\d\d-\d\d-\d\d$/.test(ends))throw 'শেষ তারিখ ঠিক নেই: '+code;return {code,pct,ends,on:c.on!==false,show:!!c.show,first:!!c.first,en:txt(c.en,100),bn:txt(c.bn,100)}});
 const v=txt(s.video,200),m=v.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/)||v.match(/^([\w-]{11})$/);if(v&&!m)throw 'ভিডিওর YouTube লিংক দিন';const a=Number(s.advance)||0;if(a<0||a>100)throw 'অগ্রিম ০ থেকে ১০০ শতাংশ হবে';
 return {coupons,video:m?m[1]:'',advance:a,payto:two(s.payto,k=>txt(k,600)||''),quarter:Math.min(60,Math.max(0,Number(s.quarter)||0)),calc:s.calc!==false,posts:s.posts!==false}}
// Rebuilds the document field by field, so nothing unexpected from the panel is ever stored.
export function clean(d){
 if(!d||!Array.isArray(d.services)||!d.services.length||d.services.length>24)throw 'অন্তত একটি সেবা লাগবে';
 const s=d.settings||{},ids=new Set(['sample','custom']);
 const id=v=>{v=txt(v,24);if(!/^[a-z0-9-]+$/.test(v)||ids.has(v))throw 'আইডি ঠিক নেই: '+v;ids.add(v);return v};
 const lang=(o,q)=>{const r={name:txt(o?.name,60)};if(!r.name)throw 'নাম খালি রাখা যাবে না (ইংরেজি ও বাংলা দুটোই লাগবে)';if(q){r.qty=txt(o.qty,60);r.items=(Array.isArray(o.items)?o.items:[]).map(x=>txt(x,140)).filter(Boolean).slice(0,12)}else r.line=txt(o.line,200);return r};
 const wa=txt(s.whatsapp,20).replace(/\D/g,'');if(wa.length<10)throw 'WhatsApp নম্বর দেশের কোডসহ দিন';
 const pixel=txt(s.pixel,20);if(pixel&&!/^\d{8,20}$/.test(pixel))throw 'Pixel আইডি শুধু সংখ্যা হবে';
 const mail=txt(s.email,120);if(!/^\S+@\S+\.\S+$/.test(mail))throw 'ইমেইল ঠিক নেই';
 return {v:1,updated:new Date().toISOString(),settings:{whatsapp:wa,phone:txt(s.phone,30),email:mail,facebook:url(s.facebook),messenger:url(s.messenger),upwork:url(s.upwork),app:url(s.app),pixel,sample:!!s.sample,pic:PHOTO.test(s.pic||'')?s.pic:'',motion:s.motion!==false,intro:s.intro!==false,daily:s.daily!==false,...more(s),google:tag(s.google),bing:tag(s.bing),home:two(s.home,k=>({title:txt(k.title,120),text:txt(k.text,400)})),seo:two(s.seo,k=>({title:txt(k.title,120),desc:txt(k.desc,300)})),
  pay:{en:(s.pay?.en||[]).map(x=>txt(x,50)).filter(Boolean).slice(0,8),bn:(s.pay?.bn||[]).map(x=>txt(x,50)).filter(Boolean).slice(0,8)}},
  services:d.services.map(x=>({id:id(x.id),img:/^[a-z-]{0,30}$/.test(x.img||'')?x.img||'':'',...(x.monthly?{monthly:true}:{}),...(x.ask?{ask:true}:{}),...(Array.isArray(x.rates)&&x.rates.length?{rates:x.rates.map(v=>txt(v,24)).filter(Boolean).slice(0,12)}:{}),...(url(x.link)?{link:url(x.link)}:{}),en:lang(x.en),bn:lang(x.bn),
   packs:(Array.isArray(x.packs)?x.packs:[]).slice(0,8).map(k=>({id:id(k.id),usd:num(k.usd,1e5),bdt:num(k.bdt,1e7),days:num(k.days,365),...(k.top?{top:true}:{}),en:lang(k.en,1),bn:lang(k.bn,1)}))})),
  rates:(Array.isArray(d.rates)?d.rates:[]).slice(0,40).map(r=>{const w=o=>{const a={name:txt(o?.name,80),unit:txt(o?.unit,60)};if(!a.name)throw 'আলাদা কাজের নাম দুই ভাষাতেই দিন';return a};return {id:id(r.id),usd:num(r.usd,1e5),bdt:num(r.bdt,1e7),en:w(r.en),bn:w(r.bn)}})}}
