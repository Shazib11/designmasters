import {json,limit,role,sameSite} from '../_lib/util.js';import {sql} from '../_lib/store.js';import {clean,find,may,out,iid,ikey} from '../_lib/invite.js';
const id=u=>new URL(u).searchParams.get('id')||'',hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');
export async function onRequestPost({request,env}){ // a new invitation
 if(!sameSite(request))return json({e:'origin'},403);const own=await role(request,env)=='admin',l=await limit(request,'invite',12);if(!own&&l.locked)return json({e:'অনেকবার হয়েছে, ১৫ মিনিট পরে আসুন'},429);
 if(+request.headers.get('content-length')>20000)return json({e:'size'},413);let d;try{d=clean(await request.json())}catch(e){return json({e:String(e)},400)}
 let db;try{db=await sql(env)}catch{return json({e:'store'},503)}const i=iid(),k=ikey(),now=Date.now();if(!own)d.song='';
 await db.prepare('INSERT INTO invites(id,key,t,upd,paid,own,data) VALUES(?,?,?,?,?,?,?)').bind(i,k,now,now,own?1:0,own?1:0,JSON.stringify(d)).run();if(!own)await l.hit();return json({id:i,key:k,paid:own})}
export async function onRequestGet({request,env}){ // for the maker: the details and who is coming
 const q=new URL(request.url).searchParams;if(/^[a-f0-9]{24}$/.test(q.get('song')||'')){const b=await env.DB.get('a:'+q.get('song'),{type:'arrayBuffer',cacheTtl:3600});return b?new Response(b,{headers:{'content-type':'audio/mpeg','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}}):json({e:'no'},404)}
 const r=await find(env,id(request.url)).catch(()=>null);if(!r||!await may(request,env,r))return json({e:'এই দাওয়াতটি পাওয়া যায়নি'},404);
 const g=await (await sql(env)).prepare('SELECT id,t,name,n,yes,wish,ev FROM guests LEFT JOIN went ON went.g=guests.id WHERE inv=? ORDER BY id DESC LIMIT 1000').bind(r.id).all(),u=await (await sql(env)).prepare('SELECT n FROM uniq WHERE inv=?').bind(r.id).first();return out(r,{guests:g.results,people:Math.max(u?.n||0,r.views?1:0)})}
export async function onRequestPut({request,env}){ // changes, or a picture (?pic) or a song (?song)
 if(!sameSite(request))return json({e:'origin'},403);const r=await find(env,id(request.url)).catch(()=>null),w=r&&await may(request,env,r);if(!w)return json({e:'এই দাওয়াতটি পাওয়া যায়নি'},404);const q=new URL(request.url).searchParams;
 if(q.has('pic')||q.has('song')){const l=await limit(request,'invpic',40);if(w!='admin'&&l.locked)return json({e:'অনেকবার হয়েছে, ১৫ মিনিট পরে আসুন'},429);const song=q.has('song');if(song&&w!='admin'&&!r.paid)return json({e:'paid'},402);const max=song?8e6:2.5e6;if(+request.headers.get('content-length')>max)return json({e:'ফাইলটি বেশি বড়'},413);
  const b=new Uint8Array(await request.arrayBuffer());if(b.length>max||b.length<100)return json({e:'ফাইলটি বেশি বড়'},413);
  if(song){const s=String.fromCharCode(...b.slice(0,12));if(!(s.startsWith('ID3')||b[0]==255&&(b[1]&224)==224||s.slice(4,8)=='ftyp'||s.startsWith('OggS')||s.startsWith('RIFF')))return json({e:'MP3 বা M4A গান দিন'},415);const h=await hash(b);await env.DB.put('a:'+h,b);return json({song:h})}
  if(!(b[0]===255&&b[1]===216&&b[2]===255))return json({e:'JPG ছবি লাগবে'},415);const h=await hash(b);await env.DB.put('p:'+h,b);if(w!='admin')await l.hit();return json({url:`/photo/${h}.jpg`})}
 if(+request.headers.get('content-length')>20000)return json({e:'size'},413);let d;try{d=clean(await request.json())}catch(e){return json({e:String(e)},400)}if(w!='admin'&&!r.paid)d.song='';
 await (await sql(env)).prepare('UPDATE invites SET data=?,upd=? WHERE id=?').bind(JSON.stringify(d),Date.now(),r.id).run();return json({id:r.id,paid:!!r.paid})}
