import {json,limit,sameSite} from '../_lib/util.js';import {sql,T} from '../_lib/store.js';import {find} from '../_lib/invite.js';
export async function onRequestPost({request,env}){
 if(!sameSite(request))return json({e:'origin'},403);const l=await limit(request,'rsvp',10);if(l.locked)return json({e:'limit'},429);if(+request.headers.get('content-length')>3000)return json({e:'size'},413);
 const d=await request.json().catch(()=>null),r=d&&await find(env,d.id).catch(()=>null),name=T(d?.name,60);if(!r||!name||!JSON.parse(r.data).rsvp)return json({e:'no'},400);
 const db=await sql(env),c=await db.prepare('SELECT COUNT(*) n FROM guests WHERE inv=?').bind(r.id).first();if(c.n>=2000)return json({e:'full'},409);
 const yes=[0,1,2].includes(d.yes)?d.yes:1,ev=yes?[...new Set(String(d.ev||'').replace(/[^0-6]/g,''))].sort().join(''):'',q=await db.prepare('INSERT INTO guests(inv,t,name,n,yes,wish) VALUES(?,?,?,?,?,?)').bind(r.id,Date.now(),name,Math.min(50,Math.max(1,d.n|0)),yes,T(d.wish,300)).run();if(ev)await db.prepare('INSERT OR REPLACE INTO went VALUES(?,?)').bind(q.meta.last_row_id,ev).run();await l.hit();return json({ok:1})}
