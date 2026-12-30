// Is this order number a paid design membership? Read only: the owner writes the payment into the order in the panel.
import {json,limit} from '../_lib/util.js';import {sql,OID} from '../_lib/store.js';
export async function onRequestGet({request,env}){const l=await limit(request,'club',40);if(l.locked)return json({e:'limit'},429);await l.hit();const id=(new URL(request.url).searchParams.get('id')||'').trim().toUpperCase();if(!OID.test(id))return json({e:'no'},404);
 const r=await (await sql(env)).prepare('SELECT t,status,paid,data FROM orders WHERE id=?').bind(id).first().catch(()=>null);if(!r||JSON.parse(r.data).pack!=='club')return json({e:'no'},404);
 if(r.status=='cancelled')return json({e:'no'},404);if(!(r.paid>0))return json({e:'wait'});const end=r.t+366*864e5;return end>Date.now()?json({ok:1,until:end}):json({e:'no'},404)}
