import {json,content,limit,site} from '../_lib/util.js';import {sql,T,rnd,who,mine,thread,money} from '../_lib/store.js';import {notify} from '../_lib/notify.js';import {deal} from '../../lib/deal.js';import {today} from '../../lib/page.js';import {bn} from '../../lib/copy.js';
export async function onRequestPost({request,env,waitUntil}){
 const o=request.headers.get('origin');if(o&&o!==new URL(request.url).origin)return json({e:'origin'},403);
 const l=await limit(request,'order',8);if(l.locked)return json({e:'limit'},429);
 if(+request.headers.get('content-length')>12000)return json({e:'size'},413);
 const d=await request.json().catch(()=>null);if(!d)return json({e:'json'},400);if(d.site)return json({e:'bot'},400);
 const r={name:T(d.name,80),contact:T(d.contact,120),files:T(d.files,400),note:T(d.note,1500),pay:T(d.pay,50),lang:d.lang==='bn'?'bn':'en',from:T(d.from,20),pack:T(d.pack,24)};
 if(!r.name||r.contact.length<6)return json({e:'name'},400);
 let db;try{db=await sql(env)}catch{return json({e:'store'},503)}
 // The price is always taken from our own list, never from the sender.
 const C=await content(env),cur=r.lang==='bn'?'BDT':'USD',me=who(r.contact);let label=r.pack==='sample'&&C.settings.sample?(r.lang=='bn'?'ফ্রি স্যাম্পল':'Free sample'):r.pack==='custom'?(r.lang=='bn'?'দাম জানতে চান':'Custom quote'):'',amt=0,off='',month=false,qty=1;const L=r.lang;
 for(const s of C.services)for(const p of s.packs)if(p.id===r.pack){label=`${s[L].name}: ${p[L].name}, ${p[L].qty}`;amt=cur=='BDT'?p.bdt:p.usd;month=!!s.monthly;if(!amt)label=''}
 for(const p of C.rates||[])if(p.id===r.pack){qty=Math.min(10000,Math.max(1,Math.round(+d.qty)||1));const u=cur=='BDT'?p.bdt:p.usd;if(u){amt=Math.round(u*qty*100)/100;label=`${p[L].name} × ${L=='bn'?bn(qty):qty}`}}
 if(r.pack==='club'){const K=(await site(env)).make.club;if(K.on&&(amt=cur=='BDT'?K.bdt:K.usd))label=L=='bn'?'ডিজাইন মেম্বারশিপ, 1 বছর':'Design membership, 1 year'}
 if(!label)return json({e:'pack'},400);
 const full=amt;if(d.code&&amt){const k=deal(C.settings,d.code,today());if(!k)return json({e:'code'},400);
  if(k.first&&await db.prepare("SELECT 1 FROM orders WHERE who=? AND amt>0 AND status!='cancelled' LIMIT 1").bind(me).first())return json({e:'first'},400);
  off=k.code;amt=cur=='BDT'?Math.round(amt*(100-k.pct)/100):Math.round(amt*(100-k.pct))/100}
 label=bn(label);const id='DM-'+rnd(6),key=rnd(24),price=amt?money(amt,cur)+(month?(cur=='BDT'?' / মাস':' / month'):''):'';
 await db.prepare('INSERT INTO orders(id,key,t,status,who,cur,amt,data) VALUES(?,?,?,?,?,?,?,?)').bind(id,key,Date.now(),'new',me,cur,amt,JSON.stringify({...r,label,month,...(off?{off,full}:{})})).run();
 await l.hit();waitUntil(notify(env,`নতুন অর্ডার ${id}\n${label}${price?'\n'+price:''}`));return json({id,key,label,price,status:'new'})}
/** Everything the customer may see about one order. Needs the private key that only the customer has. */
export async function onRequestGet({request,env}){
 const id=new URL(request.url).searchParams.get('id')||'',r=await mine(request,env,id).catch(()=>null);if(!r)return json({e:'no'},404);
 const d=JSON.parse(r.data),S=(await content(env)).settings,db=await sql(env),x=await thread(db,id),l=d.lang,rated=await db.prepare('SELECT 1 FROM reviews WHERE oid=?').bind(id).first();
 return json({id,t:r.t,status:r.status,label:d.label,name:d.name,contact:d.contact,cur:r.cur,amt:r.amt,full:d.full||r.amt,off:d.off||'',paid:r.paid,price:r.amt?money(r.amt,r.cur)+(d.month?' / month':''):'',link:d.link||'',lang:l,
  adv:Number(S.advance)||0,payto:['confirmed','working','review','delivered'].includes(r.status)?S.payto?.[l]||'':'',rated:!!rated,...x})}
