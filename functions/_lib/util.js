// Shared by every API route. KV binding: DB. Secret: ADMIN_PASSWORD (12+ characters).
import base from '../../content/default.json';
export const json=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...h}});
export const content=async env=>(env.DB&&await env.DB.get('content','json'))||base;
const te=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function mac(env,m){const k=await crypto.subtle.importKey('raw',te.encode('dm|'+env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64(await crypto.subtle.sign('HMAC',k,te.encode(m)))}
export async function same(env,a,b){const [x,y]=await Promise.all([mac(env,'c|'+a),mac(env,'c|'+b)]);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0}
export const ready=env=>!!env.DB&&typeof env.ADMIN_PASSWORD=='string'&&env.ADMIN_PASSWORD.length>=12;
export async function cookie(env){const x=String(Date.now()+14*864e5);return `__Host-dm=${x}.${await mac(env,'s|'+x)}; Path=/; Max-Age=${14*86400}; HttpOnly; Secure; SameSite=Strict`}
export async function authed(req,env){if(!ready(env))return false;const m=(req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-dm=(\d+)\.([\w-]+)/);return !!m&&+m[1]>Date.now()&&same(env,m[2],await mac(env,'s|'+m[1]))}
export const sameSite=req=>{const o=req.headers.get('origin');return !!o&&o===new URL(req.url).origin};
// Counts attempts per visitor for 15 minutes.
export async function limit(req,name,max){const C=caches.default,key=new Request(`https://limit.invalid/${name}/`+encodeURIComponent(req.headers.get('cf-connecting-ip')||'x')),h=await C.match(key),n=h?+await h.text():0;return {locked:n>=max,hit:()=>C.put(key,new Response(String(n+1),{headers:{'cache-control':'max-age=900'}}))}}
export const STATUS=['new','confirmed','working','delivered','cancelled'];
const txt=(v,n)=>typeof v=='string'?v.trim().slice(0,n):'';
const url=v=>{v=txt(v,300);if(v&&!/^https:\/\/[^\s"'<>]+$/.test(v))throw 'লিংক https:// দিয়ে শুরু হতে হবে: '+v;return v};
const num=(v,max)=>{const n=Number(v);if(!Number.isFinite(n)||n<0||n>max)throw 'দাম বা দিন ঠিক নেই: '+v;return n};
// Rebuilds the document field by field, so nothing unexpected from the panel is ever stored.
export function clean(d){
 if(!d||!Array.isArray(d.services)||!d.services.length||d.services.length>12)throw 'অন্তত একটি সেবা লাগবে';
 const s=d.settings||{},p=s.proof||{},ids=new Set(['sample','custom']);
 const id=v=>{v=txt(v,24);if(!/^[a-z0-9-]+$/.test(v)||ids.has(v))throw 'আইডি ঠিক নেই: '+v;ids.add(v);return v};
 const lang=(o,q)=>{const r={name:txt(o?.name,60)};if(!r.name)throw 'নাম খালি রাখা যাবে না (ইংরেজি ও বাংলা দুটোই লাগবে)';if(q){r.qty=txt(o.qty,60);r.items=(Array.isArray(o.items)?o.items:[]).map(x=>txt(x,140)).filter(Boolean).slice(0,12)}else r.line=txt(o.line,200);return r};
 const wa=txt(s.whatsapp,20).replace(/\D/g,'');if(wa.length<10)throw 'WhatsApp নম্বর দেশের কোডসহ দিন';
 const pixel=txt(s.pixel,20);if(pixel&&!/^\d{8,20}$/.test(pixel))throw 'Pixel আইডি শুধু সংখ্যা হবে';
 const mail=txt(s.email,120);if(!/^\S+@\S+\.\S+$/.test(mail))throw 'ইমেইল ঠিক নেই';
 return {v:1,updated:new Date().toISOString(),settings:{whatsapp:wa,phone:txt(s.phone,30),email:mail,facebook:url(s.facebook),messenger:url(s.messenger),upwork:url(s.upwork),app:url(s.app),pixel,sample:!!s.sample,
  proof:{jss:txt(p.jss,8),badge:txt(p.badge,30),rating:txt(p.rating,6),reviews:num(p.reviews,1e6),jobs:num(p.jobs,1e6),asof:txt(p.asof,10)},
  pay:{en:(s.pay?.en||[]).map(x=>txt(x,50)).filter(Boolean).slice(0,8),bn:(s.pay?.bn||[]).map(x=>txt(x,50)).filter(Boolean).slice(0,8)}},
  services:d.services.map(x=>({id:id(x.id),img:/^[a-z-]{0,30}$/.test(x.img||'')?x.img||'':'',...(x.monthly?{monthly:true}:{}),en:lang(x.en),bn:lang(x.bn),
   packs:(Array.isArray(x.packs)?x.packs:[]).slice(0,8).map(k=>({id:id(k.id),usd:num(k.usd,1e5),bdt:num(k.bdt,1e7),days:num(k.days,365),...(k.top?{top:true}:{}),en:lang(k.en,1),bn:lang(k.bn,1)}))}))}}
