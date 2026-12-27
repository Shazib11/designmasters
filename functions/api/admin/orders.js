import {json,role,sameSite,STATUS} from '../../_lib/util.js';import {sql,OID,T,thread,saveFile,who} from '../../_lib/store.js';
const no=()=>json({e:'লগইন করুন'},401);
// Orders from before the database existed are copied over once.
async function old(env,db){if(await db.prepare("SELECT 1 FROM meta WHERE k='kv'").first())return;const l=(await env.DB.list({prefix:'o:'})).keys;
 for(const k of l){const r=await env.DB.get(k.name,'json');if(!r)continue;const {id,key,t,status,price='',...d}=r;await db.prepare('INSERT OR IGNORE INTO orders(id,key,t,status,who,cur,amt,data) VALUES(?,?,?,?,?,?,?,?)').bind(id,key,t,status,who(d.contact),price.startsWith('$')?'USD':'BDT',+price.replace(/[^\d.]/g,'')||0,JSON.stringify({...d,month:/month/.test(price)})).run()}
 await db.prepare("INSERT OR REPLACE INTO meta VALUES('kv','1')").run()}
export async function onRequestGet({request,env}){
 const me=await role(request,env);if(!me)return no();const db=await sql(env),u=new URL(request.url),id=u.searchParams.get('id');await old(env,db);
 const out=r=>{const {data,key,...x}=r,o={...JSON.parse(data),...x};if(me=='staff'){delete o.amt;delete o.paid;delete o.full}else o.key=key;return o};
 if(id){const r=await db.prepare('SELECT * FROM orders WHERE id=?').bind(id).first();if(!r)return json({e:'অর্ডার নেই'},404);await db.prepare('UPDATE orders SET seen=1 WHERE id=?').bind(id).run();return json({...out(r),...await thread(db,id)})}
 const from=Math.max(0,+u.searchParams.get('from')||0),st=u.searchParams.get('s'),q=T(u.searchParams.get('q')||'',60),w=[],b=[];
 if(STATUS.includes(st)){w.push('status=?');b.push(st)}if(q){w.push('(id LIKE ? OR data LIKE ?)');b.push(`%${q}%`,`%${q}%`)}const W=w.length?' WHERE '+w.join(' AND '):'';
 const [r,c,n,days]=await db.batch([db.prepare(`SELECT * FROM orders${W} ORDER BY t DESC LIMIT 40 OFFSET ?`).bind(...b,from),db.prepare('SELECT status,COUNT(*) n,SUM(seen=0) u FROM orders GROUP BY status'),db.prepare(`SELECT COUNT(*) n FROM orders${W}`).bind(...b),db.prepare('SELECT t FROM orders WHERE t>?').bind(Date.now()-8*864e5)]);
 return json({total:n.results[0].n,count:Object.fromEntries(c.results.map(x=>[x.status,x.n])),unseen:c.results.reduce((a,x)=>a+(x.u||0),0),days:days.results.map(x=>x.t),rows:r.results.map(out)})}
export async function onRequestPost({request,env}){
 const me=await role(request,env);if(!sameSite(request)||!me)return no();const db=await sql(env),d=await request.json().catch(()=>({})),id=String(d.id||'');
 const r=OID.test(id)&&await db.prepare('SELECT * FROM orders WHERE id=?').bind(id).first();if(!r)return json({e:'অর্ডার নেই'},404);
 if(d.remove===true){if(me!='admin')return json({e:'শুধু মালিক অর্ডার মুছতে পারবেন'},403);
  for(const f of (await db.prepare('SELECT id FROM files WHERE oid=?').bind(id).all()).results)await env.DB.delete('u:'+f.id);
  await db.batch(['orders WHERE id','messages WHERE oid','files WHERE oid'].map(x=>db.prepare(`DELETE FROM ${x}=?`).bind(id)));await env.DB.delete('o:'+id);return json({ok:1})}
 if(d.text!=null){const x=T(d.text,1500);if(!x)return json({e:'মেসেজ লিখুন'},400);await db.prepare("INSERT INTO messages(oid,t,who,kind,text) VALUES(?,?,'a','msg',?)").bind(id,Date.now(),x).run();return json(await thread(db,id))}
 if(!STATUS.includes(d.status))return json({e:'অবস্থা ঠিক নেই'},400);
 const link=T(d.link,300);if(link&&!/^https:\/\/[^\s"'<>]+$/.test(link))return json({e:'লিংক https:// দিয়ে শুরু হতে হবে'},400);
 const x=JSON.parse(r.data);x.link=link;let {amt,paid}=r;
 if(me=='admin'){const n=(v,o)=>v==null||v===''?o:Number(v);amt=n(d.amt,amt);paid=n(d.paid,paid);if(!(amt>=0&&amt<1e8&&paid>=0&&paid<1e8))return json({e:'টাকার অঙ্ক ঠিক নেই'},400)}
 await db.prepare('UPDATE orders SET status=?,amt=?,paid=?,data=?,seen=1 WHERE id=?').bind(d.status,amt,paid,JSON.stringify(x),id).run();return json({ok:1})}
export async function onRequestPut({request,env}){if(!sameSite(request)||!await role(request,env))return no();const id=new URL(request.url).searchParams.get('id')||'';
 if(!OID.test(id)||!await (await sql(env)).prepare('SELECT 1 FROM orders WHERE id=?').bind(id).first())return json({e:'অর্ডার নেই'},404);
 const a=await saveFile(request,env,id,'a');return a.ok?a:json({e:{413:'ফাইল ১৫ MB-এর বেশি',409:'এক অর্ডারে ৪০টির বেশি ফাইল রাখা যায় না',507:'ফাইল রাখার ফ্রি জায়গা ভরে গেছে। Drive লিংক দিন।',415:'এই ধরনের ফাইল নেওয়া যায় না'}[a.status]||'ফাইল ওঠেনি'},a.status)}
