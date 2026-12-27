import {json,authed,sameSite,STATUS} from '../../_lib/util.js';
export async function onRequestGet({request,env}){
 if(!await authed(request,env))return json({e:'লগইন করুন'},401);
 let keys=[],cursor;do{const r=await env.DB.list({prefix:'o:',cursor});keys.push(...r.keys);cursor=r.list_complete?null:r.cursor}while(cursor&&keys.length<5000);
 keys.sort((a,b)=>(b.metadata?.t||0)-(a.metadata?.t||0));
 const from=Math.max(0,+new URL(request.url).searchParams.get('from')||0),rows=(await Promise.all(keys.slice(from,from+40).map(k=>env.DB.get(k.name,'json')))).filter(Boolean).map(({key,...r})=>r);
 const count={};for(const k of keys)count[k.metadata?.s||'new']=(count[k.metadata?.s||'new']||0)+1;
 return json({total:keys.length,count,rows})}
export async function onRequestPost({request,env}){
 if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>({})),id=String(d.id||'');if(!/^DM-[A-Z2-9]{6}$/.test(id))return json({e:'অর্ডার নেই'},404);
 const r=await env.DB.get('o:'+id,'json');if(!r)return json({e:'অর্ডার নেই'},404);
 if(d.remove===true){await env.DB.delete('o:'+id);return json({ok:1})}
 if(!STATUS.includes(d.status))return json({e:'অবস্থা ঠিক নেই'},400);
 const link=String(d.link||'').trim().slice(0,300);if(link&&!/^https:\/\/[^\s"'<>]+$/.test(link))return json({e:'লিংক https:// দিয়ে শুরু হতে হবে'},400);
 r.status=d.status;r.link=link;await env.DB.put('o:'+id,JSON.stringify(r),{expirationTtl:63072000,metadata:{t:r.t,s:r.status}});return json({ok:1})}
