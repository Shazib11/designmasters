import {json,authed,sameSite,content} from '../../_lib/util.js';import {sql,T,forget} from '../../_lib/store.js';import {connect,sync} from '../../_lib/facebook.js';
const state=async env=>{const fb=await env.DB.get('fb','json'),db=await sql(env),m=Object.fromEntries((await db.prepare("SELECT k,v FROM meta WHERE k LIKE 'fb%'").all()).results.map(x=>[x.k,x.v]));
 return {on:!!fb,name:fb?.name||'',auto:fb?.auto!==false,last:+m.fblast||0,err:fb?m.fberr||'':'',ai:!!env.AI,rows:(await db.prepare('SELECT * FROM posts ORDER BY t DESC LIMIT 60').all()).results.map(({data,...x})=>({...x,...JSON.parse(data)}))}};
export const onRequestGet=async({request,env})=>await authed(request,env)?json(await state(env)):json({e:'লগইন করুন'},401);
export async function onRequestPost({request,env}){if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);const d=await request.json().catch(()=>({})),db=await sql(env);
 if(d.connect){const k={app:T(d.connect.app,30),secret:T(d.connect.secret,80),token:T(d.connect.token,800),page:T(d.connect.page,30)};if(!/^\d{8,20}$/.test(k.app)||!/^[a-f0-9]{32}$/.test(k.secret)||k.token.length<40)return json({e:'App ID, App Secret ও Token তিনটিই ঠিকভাবে পেস্ট করুন'},400);
  try{const r=await connect(env,k,(await content(env)).settings.facebook||'');if(r.choose)return json(r);await db.batch(["INSERT OR REPLACE INTO meta VALUES('fbnext','0')","INSERT OR REPLACE INTO meta VALUES('fberr','')"].map(x=>db.prepare(x)));await sync(env,true)}catch(e){return json({e:'Facebook বলছে: '+String(e.message||e).slice(0,250)},400)}}
 else if(d.off){await env.DB.delete('fb')}
 else if('auto' in d){const fb=await env.DB.get('fb','json');if(fb){fb.auto=!!d.auto;await env.DB.put('fb',JSON.stringify(fb));}}
 else if(d.sync){const r=await sync(env,true);if(r.error)return json({e:'Facebook বলছে: '+r.error},400)}
 else if(d.post){const p=d.post,two=l=>({title:T(p[l]?.title,90),text:T(p[l]?.text,320)}),x={en:two('en'),bn:two('bn')};if(p.show&&(!x.en.title||!x.bn.title))return json({e:'দুই ভাষাতেই শিরোনাম দিন'},400);
  await db.prepare('UPDATE posts SET show=?,service=?,kind=?,data=? WHERE id=?').bind(p.show?1:0,T(p.service,24),['work','tip','offer','news','other'].includes(p.kind)?p.kind:'other',JSON.stringify(x),String(p.id)).run()}
 await forget(env);return json(await state(env))}
