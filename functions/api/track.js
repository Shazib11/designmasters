import {json,limit} from '../_lib/util.js';import {sql,who,OID} from '../_lib/store.js';
// Order number plus the phone or email that was used gives the key back, for people who lost their link.
export async function onRequestPost({request,env}){
 const l=await limit(request,'track',10);if(l.locked)return json({e:'limit'},429);await l.hit();
 const d=await request.json().catch(()=>({})),id=String(d.id||'').trim().toUpperCase().replace(/^(DM)?-?/,'DM-'),c=who(d.contact);if(!OID.test(id)||c.length<6)return json({e:'no'},404);
 const r=await (await sql(env)).prepare('SELECT key,who FROM orders WHERE id=?').bind(id).first();return r&&r.who===c?json({id,key:r.key}):json({e:'no'},404)}
