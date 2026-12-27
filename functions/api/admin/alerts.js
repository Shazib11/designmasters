import {json,authed,role,sameSite} from '../../_lib/util.js';import {sql,T} from '../../_lib/store.js';import {vapid,notify,telegram} from '../../_lib/notify.js';
// ?last=1 is asked by the panel's background worker when a notification arrives.
export async function onRequestGet({request,env}){if(!await role(request,env))return json({e:'লগইন করুন'},401);const db=await sql(env);
 if(new URL(request.url).searchParams.has('last'))return json({text:(await db.prepare("SELECT v FROM meta WHERE k='alert'").first())?.v||''});
 if(!await authed(request,env))return json({e:'লগইন করুন'},401);const g=await env.DB.get('tg','json'),s=await env.DB.get('staff');return json({key:(await vapid(env,true)).pub,phones:(await db.prepare('SELECT COUNT(*) n FROM push').first()).n,telegram:g?.name||'',staff:!!s})}
export async function onRequestPost({request,env}){if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);const d=await request.json().catch(()=>({})),db=await sql(env);
 if(d.add){let u;try{u=new URL(d.add)}catch{}if(!u||u.protocol!='https:'||!/(\.|^)(googleapis\.com|mozilla\.com|windows\.com|apple\.com)$/.test(u.hostname))return json({e:'এই ব্রাউজারে নোটিফিকেশন চলবে না'},400);await db.prepare('INSERT OR REPLACE INTO push VALUES(?,?)').bind(u.href,Date.now()).run()}
 else if(d.drop)await db.prepare('DELETE FROM push WHERE endpoint=?').bind(String(d.drop)).run();
 else if(d.tg){const t=T(d.tg,100);if(!/^\d{6,14}:[\w-]{30,60}$/.test(t))return json({e:'বট টোকেন ঠিক নেই'},400);const me=await telegram(t,'getMe').catch(()=>null);if(!me?.ok)return json({e:'Telegram এই টোকেন চিনছে না'},400);
  const up=await telegram(t,'getUpdates',{limit:20}),c=up.result?.map(x=>x.message?.chat).filter(x=>x?.type=='private').pop();if(!c)return json({e:`Telegram-এ @${me.result.username} খুলে Start চাপুন, তারপর আবার যুক্ত করুন`},400);await env.DB.put('tg',JSON.stringify({token:t,chat:c.id,name:'@'+me.result.username}))}
 else if(d.tgoff)await env.DB.delete('tg');
 if(d.test||d.tg||d.add){const n=await notify(env,d.tg?'Design Masters: Telegram যুক্ত হয়েছে। নতুন অর্ডার এলে এখানে জানবেন।':'পরীক্ষা: নতুন অর্ডার এলে এভাবে জানবেন।');if(d.test)return json({n})}return json({ok:1})}
