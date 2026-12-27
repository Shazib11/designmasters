// Reads the owner's Facebook page every hour, works out what each new post is, writes it in both languages and puts it on the website.
import {sql,forget} from './store.js';import {notify} from './notify.js';
const G='https://graph.facebook.com/v25.0/';
async function get(path,q,base=G){const u=new URL(path,base);for(const k in q)u.searchParams.set(k,q[k]);const r=await fetch(u),d=await r.json().catch(()=>({}));if(d.error||!r.ok){const e=new Error(d.error?.message||'Facebook '+r.status);e.code=d.error?.code;throw e}return d}
/** Turns the short key from Facebook's tool into the page's own lasting key. The app secret is used once and not kept. */
export async function connect(env,{app,secret,token,page},wanted,base){
 const user=(await get('oauth/access_token',{grant_type:'fb_exchange_token',client_id:app,client_secret:secret,fb_exchange_token:token},base)).access_token;
 const list=(await get('me/accounts',{fields:'id,name,username,access_token',limit:100,access_token:user},base)).data||[];
 if(!list.length)throw new Error('এই কী দিয়ে কোনো পেজ পাওয়া যায়নি। কী তৈরির সময় পেজটি বেছে নিন।');
 const slug=(wanted.match(/facebook\.com\/([^/?#]+)/)||[])[1]?.toLowerCase(),p=page?list.find(x=>x.id==page):list.find(x=>x.username?.toLowerCase()==slug)||(list.length==1?list[0]:null);
 if(!p)return {choose:list.map(x=>({id:x.id,name:x.name}))};
 await get(p.id+'/published_posts',{fields:'id',limit:1,access_token:p.access_token},base);
 const old=await env.DB.get('fb','json');await env.DB.put('fb',JSON.stringify({page:p.id,name:p.name,token:p.access_token,auto:old?.auto!==false,since:Date.now()}));return {name:p.name}}
const KINDS=['work','tip','offer','news','other'],SV=['product','model','social','video','aivideo','invite','growth','ads','seo','brand','web','shoot','software','wedding'];
const ASK=`You file Facebook posts of Design Masters, a photo editing and design studio in Dhaka, on its website. You get the text of one post and sometimes its picture.
Answer with JSON only: {"show":true,"kind":"work","service":"product","en":{"title":"","text":""},"bn":{"title":"","text":""}}
show: true only if the post is about the studio's work, services, offers, or advice about photos and design. false for personal, political, religious or festival greetings, complaints, jokes, shared news, or anything unclear.
kind: work (finished work), tip (advice), offer (price or discount), news (about the studio), other.
service: product (product photo editing, background removal, retouching), model (AI or model photos, clothes shown on a person), social (social media post design), video (reels, motion graphics), aivideo (AI video), invite (digital invitation cards), growth (page management), ads (Facebook ads, boosting), seo, brand (logo, packaging, print), web (websites), shoot (photo or video shoots), software (apps, software), wedding (wedding or event photo editing), or "" if none fits.
en: natural American English. bn: natural Bangla in Bangla script. title: at most 60 characters. text: one or two sentences, at most 260 characters.
Use only facts that are in the post or clearly visible in the picture. Never invent prices, names, brands or results. No emoji, hashtags, phone numbers or links.`;
const str=(v,n)=>typeof v=='string'?v.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'').replace(/#\S+/g,'').replace(/https?:\S+/g,'').replace(/\s+/g,' ').trim().slice(0,n):'';
/** Checks everything the model answered. Anything that does not fit is refused, and the post is tried again later. */
export function judge(r){let d=r?.response??r?.choices?.[0]?.message?.content;if(typeof d=='string'){const m=d.match(/\{[\s\S]*\}/);try{d=JSON.parse(m[0])}catch{return null}}if(Array.isArray(d))d=d[0];if(!d||typeof d!='object')return null;
 const o={show:d.show===true,kind:KINDS.includes(d.kind)?d.kind:'other',service:SV.includes(d.service)?d.service:'',en:{title:str(d.en?.title,90),text:str(d.en?.text,320)},bn:{title:str(d.bn?.title,90),text:str(d.bn?.text,320)}};
 if(!o.en.title||!/[\u0980-\u09ff]/.test(o.bn.title)||/[\u0980-\u09ff]/.test(o.en.title))return null;return o}
const MODELS=['@cf/meta/llama-4-scout-17b-16e-instruct','@cf/mistralai/mistral-small-3.1-24b-instruct'];
const uri=b=>{let s='';for(let i=0;i<b.length;i+=8190)s+=String.fromCharCode(...b.subarray(i,i+8190));return 'data:image/jpeg;base64,'+btoa(s)};
export async function analyse(env,text,pic){if(!env.AI)throw new Error('AI নেই');const say=text||'(no text, look at the picture)';let last;
 for(const m of MODELS)for(const content of pic?[[{type:'text',text:say},{type:'image_url',image_url:{url:uri(pic)}}],text]:[say]){if(!content)continue;
  try{const o=judge(await env.AI.run(m,{messages:[{role:'system',content:ASK},{role:'user',content}],max_tokens:900,temperature:.2}));if(o)return o}catch(e){last=e;console.error('ai',m,String(e).slice(0,200))}}
 if(last)throw last;return null}
async function picture(env,u){try{if(!u||!/^https:\/\/[a-z0-9.-]+\.(fbcdn\.net|facebook\.com|fbsbx\.com)\//.test(u))return {};const r=await fetch(u);if(!r.ok)return {};const b=new Uint8Array(await r.arrayBuffer());if(b.length>3e6||b[0]!==255||b[1]!==216)return {};
 const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');if(!await env.DB.get('p:'+h,'stream'))await env.DB.put('p:'+h,b);return {url:`/photo/${h}.jpg`,bytes:b}}catch{return {}}}
const print=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('');
/** One run at a time, at most once an hour (or after two minutes when posts are still waiting). [force] is the panel's button. */
export async function sync(env,force=false,base,pic=picture){
 const fb=await env.DB?.get('fb','json');if(!fb)return {off:true};
 const db=await sql(env),now=Date.now();await db.prepare("INSERT OR IGNORE INTO meta VALUES('fbnext','0')").run();
 const lock=await db.prepare("UPDATE meta SET v=? WHERE k='fbnext' AND CAST(v AS INTEGER)<?").bind(String(now+36e5),force?now+36e5-15e3:now).run();if(!lock.meta.changes)return {wait:true};
 const put=(k,v)=>db.prepare('INSERT OR REPLACE INTO meta VALUES(?,?)').bind(k,String(v)).run();
 try{
  const rows=((await get(fb.page+'/published_posts',{fields:'id,message,created_time,permalink_url,full_picture',limit:25,access_token:fb.token},base)).data||[]).map(p=>({id:p.id,t:Date.parse(String(p.created_time).replace(/([+-]\d\d)(\d\d)$/,'$1:$2'))||now,text:String(p.message||'').slice(0,3000),pic:p.full_picture||'',link:/^https:\/\/(www\.)?facebook\.com\//.test(p.permalink_url||'')?p.permalink_url:''})).filter(p=>p.text||p.pic);
  const have=new Map((await db.prepare('SELECT id,t,hash FROM posts').all()).results.map(x=>[x.id,x]));let added=0,left=0,bad='',gone=0;
  // A post that was removed on Facebook leaves the website too.
  if(rows.length){const ids=new Set(rows.map(r=>r.id)),old=Math.min(...rows.map(r=>r.t));for(const [id,x] of have)if(x.t>old&&!ids.has(id)&&!id.startsWith('own'))await db.prepare('DELETE FROM posts WHERE id=?').bind(id).run(),gone++}
  for(const p of rows){const h=await print(p.text);if(have.get(p.id)?.hash==h)continue;if(added>=4){left++;continue}
   const im=await pic(env,p.pic);let o;try{o=await analyse(env,p.text,im.bytes)}catch(e){bad=String(e.message||e)}
   if(!o){left++;continue}
   await db.prepare('INSERT INTO posts VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET hash=excluded.hash,kind=excluded.kind,service=excluded.service,img=excluded.img,data=excluded.data').bind(p.id,p.t,h,o.show&&fb.auto!==false?1:0,o.kind,o.service,im.url||'',p.link,JSON.stringify({en:o.en,bn:o.bn})).run();added++}
  if(left)await put('fbnext',now+(bad?18e5:12e4));await put('fblast',now);await put('fberr',bad&&left?'AI: '+bad.slice(0,200):'');if(added||gone)await forget(env);return {added,left,seen:rows.length}
 }catch(e){const had=(await db.prepare("SELECT v FROM meta WHERE k='fberr'").first())?.v;await put('fberr',String(e.message||e).slice(0,300));if(e.code==190&&!had)await notify(env,'Facebook পেজের সংযোগ কেটে গেছে। অ্যাডমিনের "ফেসবুক" ট্যাব থেকে আবার যুক্ত করুন।');return {error:String(e.message||e)}}}
