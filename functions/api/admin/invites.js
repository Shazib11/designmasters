import {json,authed,sameSite} from '../../_lib/util.js';import {sql} from '../../_lib/store.js';
export async function onRequestGet({request,env}){if(!await authed(request,env))return json({e:'লগইন করুন'},401);
 const r=await (await sql(env)).prepare('SELECT i.*,(SELECT COUNT(*) FROM guests g WHERE g.inv=i.id AND g.yes=1) c,(SELECT COALESCE(SUM(n),0) FROM guests g WHERE g.inv=i.id AND g.yes=1) s FROM invites i ORDER BY t DESC LIMIT 300').all();
 return json({rows:r.results.map(({data,key,...x})=>{const d=JSON.parse(data);return {...x,paid:!!x.paid,own:!!x.own,a:d.a,b:d.b,date:d.date,tpl:d.tpl,type:d.type,phone:d.phone,cover:d.cover}})})}
export async function onRequestPost({request,env}){if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>({})),db=await sql(env),i=String(d.id||'');if(d.remove)await db.batch([db.prepare('DELETE FROM guests WHERE inv=?').bind(i),db.prepare('DELETE FROM invites WHERE id=?').bind(i)]);else await db.prepare('UPDATE invites SET paid=? WHERE id=?').bind(d.paid?1:0,i).run();return json({ok:1})}
