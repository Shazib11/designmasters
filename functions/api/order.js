import {json,content,same,limit,STATUS} from '../_lib/util.js';
const AZ='ABCDEFGHJKMNPQRSTUVWXYZ23456789',rnd=n=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<248&&s.length<n)s+=AZ[b%31];return s};
const T=(v,n)=>typeof v=='string'?v.trim().slice(0,n):'';
export async function onRequestPost({request,env}){
 const o=request.headers.get('origin');if(o&&o!==new URL(request.url).origin)return json({e:'origin'},403);
 if(!env.DB)return json({e:'store'},503);
 const l=await limit(request,'order',8);if(l.locked)return json({e:'limit'},429);
 if(+request.headers.get('content-length')>12000)return json({e:'size'},413);
 const d=await request.json().catch(()=>null);if(!d)return json({e:'json'},400);
 if(d.site)return json({e:'bot'},400);
 const r={name:T(d.name,80),contact:T(d.contact,120),files:T(d.files,400),note:T(d.note,1500),pay:T(d.pay,50),lang:d.lang==='bn'?'bn':'en',from:T(d.from,20),t:Date.now(),status:'new'};
 if(!r.name||r.contact.length<6)return json({e:'name'},400);
 // The price is always taken from our own list, never from the sender.
 const C=await content(env);let label=d.pack==='sample'?'Free sample':d.pack==='custom'?'Custom quote':'',price='';
 for(const s of C.services)for(const p of s.packs)if(p.id===d.pack){label=`${s.en.name}: ${p.en.name}, ${p.en.qty}`;price=(r.lang==='bn'?'৳'+p.bdt:'$'+p.usd)+(s.monthly?' / month':'')}
 if(!label)return json({e:'pack'},400);
 const id='DM-'+rnd(6),key=rnd(24);
 await env.DB.put('o:'+id,JSON.stringify({id,key,pack:d.pack,label,price,...r}),{expirationTtl:63072000,metadata:{t:r.t,s:'new'}});
 await l.hit();return json({id,key,label,price,status:'new'})}
// The app checks one of its own orders. Needs the private key that only the sender received.
export async function onRequestGet({request,env}){
 const u=new URL(request.url),id=u.searchParams.get('id')||'',k=request.headers.get('x-order-key')||'';
 if(!env.DB||!env.ADMIN_PASSWORD||!/^DM-[A-Z2-9]{6}$/.test(id)||k.length!==24)return json({e:'no'},404);
 const r=await env.DB.get('o:'+id,'json');if(!r||!await same(env,r.key,k))return json({e:'no'},404);
 return json({id,label:r.label,price:r.price,status:STATUS.includes(r.status)?r.status:'new',link:r.link||''})}
