import {json,authed,sameSite} from '../../_lib/util.js';import {sql,T,hex,forget} from '../../_lib/store.js';
export const onRequestGet=async({request,env})=>await authed(request,env)?json({rows:(await (await sql(env)).prepare('SELECT * FROM reviews ORDER BY t DESC LIMIT 300').all()).results}):json({e:'লগইন করুন'},401);
export async function onRequestPost({request,env}){if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);const d=await request.json().catch(()=>({})),db=await sql(env),done=async()=>{await forget(env);return json({ok:1})};
 if(d.remove){await db.prepare('DELETE FROM reviews WHERE id=?').bind(String(d.remove)).run();return done()}
 if(d.id){await db.prepare('UPDATE reviews SET show=? WHERE id=?').bind(d.show?1:0,String(d.id)).run();return done()}
 const name=T(d.name,60),text=T(d.text,600),stars=Math.round(+d.stars);if(!name||!text||!(stars>=1&&stars<=5))return json({e:'নাম, তারা ও লেখা দিন'},400);
 await db.prepare("INSERT INTO reviews VALUES(?,'',?,1,?,?,?,?,?)").bind(hex(8),Date.now(),stars,name,T(d.place,60),/[\u0980-\u09ff]/.test(text)?'bn':'en',text).run();return done()}
