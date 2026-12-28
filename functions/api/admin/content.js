import {json,authed,sameSite,content,feed,site,clean,cleanFeed,cleanSite} from '../../_lib/util.js';import {catalog} from '../../../lib/text.js';
// ?doc=feed edits guides, tips and work photos, ?doc=site texts, colors and page order. Without it: packages and settings.
const DOCS={content:[clean,content],feed:[cleanFeed,feed],site:[cleanSite,site]};
const pick=(request,env)=>{const q=new URL(request.url).searchParams.get('doc'),key=Object.hasOwn(DOCS,q)?q:'content';return {key,clean:DOCS[key][0],read:()=>DOCS[key][1](fresh(env))}};
const fresh=env=>({DB:env.DB&&{get:(k,o)=>env.DB.get(k,typeof o=='string'?o:o.type)}});
// Every save keeps the version before it for 60 days, so a mistake can be undone.
const store=async(env,k,now,c)=>{await env.DB.put(`v:${k}:${Date.now()}`,JSON.stringify(now),{expirationTtl:60*86400});await env.DB.put(k,JSON.stringify(c))};
export async function onRequestGet({request,env}){if(!await authed(request,env))return json({e:'লগইন করুন'},401);const q=new URL(request.url).searchParams;
 if(q.has('texts'))return json(catalog(await content(fresh(env))));
 if(q.has('versions')){const L=await Promise.all(Object.keys(DOCS).map(k=>env.DB.list({prefix:`v:${k}:`,limit:1000})));return json({rows:L.flatMap((r,i)=>r.keys.map(x=>({doc:Object.keys(DOCS)[i],t:+x.name.split(':')[2]}))).sort((a,b)=>b.t-a.t).slice(0,60)})}
 return json(await pick(request,env).read())}
export async function onRequestPost({request,env}){ // goes back to an earlier version; the present one is kept too
 if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>({}));if(!Object.hasOwn(DOCS,d.doc)||!Number.isSafeInteger(d.t))return json({e:'এই কপিটি নেই'},400);
 const old=await env.DB.get(`v:${d.doc}:${d.t}`,'json');if(!old)return json({e:'এই কপিটি আর নেই'},404);
 try{const c=DOCS[d.doc][0](old);await store(env,d.doc,await DOCS[d.doc][1](fresh(env)),c);return json(c)}catch(e){return json({e:String(e)},400)}}
export async function onRequestPut({request,env}){
 if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>null),k=pick(request,env),now=await k.read();let c;
 // Two open panels must not silently overwrite each other.
 if(d?.updated!==now.updated)return json({e:'অন্য জায়গা থেকে বদলানো হয়েছে। পাতাটি রিলোড করে আবার করুন।'},409);
 try{c=k.clean(d)}catch(e){return json({e:String(e)},400)}
 await store(env,k.key,now,c);return json(c)}
