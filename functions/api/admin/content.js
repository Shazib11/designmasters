import {json,authed,sameSite,content,clean} from '../../_lib/util.js';
export const onRequestGet=async({request,env})=>await authed(request,env)?json(await content(env)):json({e:'লগইন করুন'},401);
export async function onRequestPut({request,env}){
 if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>null);let c;
 // Two open panels must not silently overwrite each other.
 const now=await content(env);if(d?.updated!==now.updated)return json({e:'অন্য জায়গা থেকে বদলানো হয়েছে। পাতাটি রিলোড করে আবার করুন।'},409);
 try{c=clean(d)}catch(e){return json({e:String(e)},400)}
 if(env.DB.put){await env.DB.put('content:last',JSON.stringify(now));await env.DB.put('content',JSON.stringify(c))}
 return json(c)}
