import {json,limit} from '../_lib/util.js';import {sql,T,mine,hex} from '../_lib/store.js';import {notify} from '../_lib/notify.js';
const WORD={msg:'নতুন মেসেজ',ok:'কাস্টমার কাজ অনুমোদন করেছেন',change:'কাস্টমার বদলাতে বলেছেন',pay:'কাস্টমার টাকা পাঠিয়েছেন বলে জানিয়েছেন',review:'নতুন রিভিউ, দেখে অনুমোদন দিন'};
export async function onRequestPost({request,env,waitUntil}){
 const l=await limit(request,'msg',40);if(l.locked)return json({e:'limit'},429);
 const d=await request.json().catch(()=>({})),r=await mine(request,env,d.id);if(!r)return json({e:'no'},404);
 const kind=d.kind in WORD?d.kind:'msg',text=T(d.text,kind=='review'?600:1500);if(!text&&kind!='ok')return json({e:'text'},400);
 const db=await sql(env),t=Date.now(),o=JSON.parse(r.data);
 if(kind=='review'){const stars=Math.round(+d.stars);if(r.status!='delivered'||!(stars>=1&&stars<=5))return json({e:'no'},400);
  if(await db.prepare('SELECT 1 FROM reviews WHERE oid=?').bind(r.id).first())return json({e:'done'},409);
  await db.prepare('INSERT INTO reviews VALUES(?,?,?,0,?,?,?,?,?)').bind(hex(8),r.id,t,stars,o.name,'',o.lang,text).run()}
 else{if((await db.prepare('SELECT COUNT(*) n FROM messages WHERE oid=?').bind(r.id).first()).n>=400)return json({e:'limit'},429);
  if((kind=='ok'||kind=='change')&&r.status!='review')return json({e:'no'},400);
  await db.batch([db.prepare("INSERT INTO messages(oid,t,who,kind,text) VALUES(?,?,'c',?,?)").bind(r.id,t,kind,text),db.prepare('UPDATE orders SET seen=0'+(kind=='change'?",status='working'":'')+' WHERE id=?').bind(r.id)])}
 await l.hit();waitUntil(notify(env,`${WORD[kind]}: ${r.id}`));return json({ok:1,t})}
