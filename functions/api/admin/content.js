import {json,authed,sameSite,content,feed,clean,cleanFeed} from '../../_lib/util.js';
// ?doc=feed edits guides, tips and work photos. Without it: packages and settings.
const pick=(request,env)=>new URL(request.url).searchParams.get('doc')=='feed'?{key:'feed',clean:cleanFeed,read:()=>feed(fresh(env))}:{key:'content',clean,read:()=>content(fresh(env))};
const fresh=env=>({DB:env.DB&&{get:(k,o)=>env.DB.get(k,typeof o=='string'?o:o.type)}});
export const onRequestGet=async({request,env})=>await authed(request,env)?json(await pick(request,env).read()):json({e:'লগইন করুন'},401);
export async function onRequestPut({request,env}){
 if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>null),k=pick(request,env),now=await k.read();let c;
 // Two open panels must not silently overwrite each other.
 if(d?.updated!==now.updated)return json({e:'অন্য জায়গা থেকে বদলানো হয়েছে। পাতাটি রিলোড করে আবার করুন।'},409);
 try{c=k.clean(d)}catch(e){return json({e:String(e)},400)}
 await env.DB.put(k.key+':last',JSON.stringify(now));await env.DB.put(k.key,JSON.stringify(c));return json(c)}
