// Orders, messages, files, Facebook posts and reviews live in a D1 database bound as SQL.
import {json,same,PHOTO} from './util.js';
const TABLES=['CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,key TEXT,t INTEGER,status TEXT,who TEXT,cur TEXT,amt REAL,paid REAL DEFAULT 0,seen INTEGER DEFAULT 0,data TEXT)','CREATE INDEX IF NOT EXISTS o_t ON orders(t)','CREATE INDEX IF NOT EXISTS o_w ON orders(who)',
'CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,oid TEXT,t INTEGER,who TEXT,kind TEXT,text TEXT)','CREATE INDEX IF NOT EXISTS m_o ON messages(oid)',
'CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY,oid TEXT,t INTEGER,who TEXT,name TEXT,type TEXT,size INTEGER)','CREATE INDEX IF NOT EXISTS f_o ON files(oid)','CREATE INDEX IF NOT EXISTS f_t ON files(t)',
'CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,t INTEGER,hash TEXT,show INTEGER,kind TEXT,service TEXT,img TEXT,link TEXT,data TEXT)','CREATE INDEX IF NOT EXISTS p_t ON posts(t)',
'CREATE TABLE IF NOT EXISTS reviews(id TEXT PRIMARY KEY,oid TEXT,t INTEGER,show INTEGER,stars INTEGER,name TEXT,place TEXT,lang TEXT,text TEXT)',
'CREATE TABLE IF NOT EXISTS invites(id TEXT PRIMARY KEY,key TEXT,t INTEGER,upd INTEGER,paid INTEGER DEFAULT 0,own INTEGER DEFAULT 0,views INTEGER DEFAULT 0,data TEXT)','CREATE INDEX IF NOT EXISTS i_t ON invites(t)','CREATE TABLE IF NOT EXISTS guests(id INTEGER PRIMARY KEY AUTOINCREMENT,inv TEXT,t INTEGER,name TEXT,n INTEGER,yes INTEGER,wish TEXT)','CREATE INDEX IF NOT EXISTS g_i ON guests(inv)',
'CREATE TABLE IF NOT EXISTS went(g INTEGER PRIMARY KEY,ev TEXT)','CREATE TABLE IF NOT EXISTS uniq(inv TEXT PRIMARY KEY,n INTEGER)',
'CREATE TABLE IF NOT EXISTS made(d TEXT,who TEXT,n INTEGER,PRIMARY KEY(d,who))',
'CREATE TABLE IF NOT EXISTS push(endpoint TEXT PRIMARY KEY,t INTEGER)','CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT)'];
let made=false;
export async function sql(env){if(!env.SQL)throw new Error('no store');if(!made){await env.SQL.batch(TABLES.map(s=>env.SQL.prepare(s)));made=true}return env.SQL}
export const T=(v,n)=>typeof v=='string'?v.trim().slice(0,n):'';
const AZ='ABCDEFGHJKMNPQRSTUVWXYZ23456789';export const rnd=n=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<248&&s.length<n)s+=AZ[b%31];return s};
export const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');
/** The same person writes 01712…, +8801712… or ০১৭১২…: compare the last ten digits, or the email in small letters. */
export const who=c=>{c=String(c||'').toLowerCase().trim();if(c.includes('@'))return c;const d=c.replace(/[০-৯]/g,x=>'০১২৩৪৫৬৭৮৯'.indexOf(x)).replace(/\D/g,'');return d.slice(-10)||c};
export const OID=/^DM-[A-Z2-9]{6}$/;
export async function mine(request,env,id){const k=request.headers.get('x-order-key')||'';if(!env.ADMIN_PASSWORD||!OID.test(id||'')||k.length!==24)return null;const r=await (await sql(env)).prepare('SELECT * FROM orders WHERE id=?').bind(id).first();return r&&await same(env,r.key,k)?r:null}
export async function thread(db,id){const [m,f]=await db.batch([db.prepare('SELECT id,t,who,kind,text FROM messages WHERE oid=? ORDER BY id LIMIT 500').bind(id),db.prepare('SELECT id,t,who,name,type,size FROM files WHERE oid=? ORDER BY t').bind(id)]);return {messages:m.results,files:f.results}}
export const money=(n,cur)=>cur=='BDT'?Math.round(n).toLocaleString('en-US')+' টাকা':'$'+(Math.round(n*100)/100);
// ---- files that go with an order ----
const head=(b,...x)=>x.every((v,i)=>b[i]===v);
export function sniff(b){if(head(b,255,216,255))return 'image/jpeg';if(head(b,137,80,78,71))return 'image/png';const s=String.fromCharCode(...b.slice(0,12));if(s.startsWith('RIFF')&&s.slice(8)=='WEBP')return 'image/webp';if(s.slice(4,8)=='ftyp'&&/hei|mif|avif|hev/.test(s.slice(8,12)))return 'image/heic';if(s.startsWith('II*\0')||s.startsWith('MM\0*'))return 'image/tiff';if(s.startsWith('8BPS'))return 'image/vnd.adobe.photoshop';if(s.startsWith('%PDF'))return 'application/pdf';if(head(b,80,75,3,4))return 'application/zip';return ''}
export async function saveFile(request,env,oid,by){
 const MAX=15e6;if(+request.headers.get('content-length')>MAX)return json({e:'big'},413);
 const db=await sql(env),now=Date.now(),u=await db.prepare('SELECT COUNT(*) n,(SELECT COALESCE(SUM(size),0) FROM files WHERE t>?) s FROM files WHERE oid=?').bind(now-45*864e5,oid).first();
 if(u.n>=40)return json({e:'many'},409);if(u.s>850e6)return json({e:'full'},507);
 const buf=await request.arrayBuffer();if(!buf.byteLength||buf.byteLength>MAX)return json({e:'big'},413);
 const type=sniff(new Uint8Array(buf,0,Math.min(16,buf.byteLength)));if(!type)return json({e:'type'},415);
 const id=hex(16),name=(decodeURIComponent(new URL(request.url).searchParams.get('name')||'')||'photo').replace(/[^\p{L}\p{M}\p{N} ._()-]/gu,'').slice(0,90)||'photo';
 await env.DB.put('u:'+id,buf,{expirationTtl:45*86400});
 await db.prepare('INSERT INTO files VALUES(?,?,?,?,?,?,?)').bind(id,oid,now,by,name,type,buf.byteLength).run();
 return json({id,name,type,size:buf.byteLength,who:by,t:now})}
// ---- what the public pages show ----
/** Posts and reviews for the pages. The database is far away, so the pages read a ready list that is kept close to the visitor. */
export async function extra(env){const x=env.DB&&await env.DB.get('extra',{type:'json',cacheTtl:60}).catch(()=>null);return x||forget(env).catch(e=>{console.error('extra',e);return {posts:[],reviews:[]}})}
/** Makes that list again. Called whenever a post or a review changes. */
export async function forget(env){const db=await sql(env),[p,r]=await db.batch([db.prepare('SELECT id,t,kind,service,img,link,data FROM posts WHERE show=1 ORDER BY t DESC LIMIT 60'),db.prepare('SELECT id,t,stars,name,place,lang,text FROM reviews WHERE show=1 ORDER BY t DESC LIMIT 60')]),
 x={posts:p.results.map(({data,...y})=>({...y,img:PHOTO.test(y.img||'')?y.img:'',...JSON.parse(data)})),reviews:r.results};await env.DB.put('extra',JSON.stringify(x));return x}
