// Tells the owner's phone that something happened. Two ways, both set up in the panel: the panel's own notifications, and Telegram.
import {sql} from './store.js';
const te=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export async function vapid(env,make){let v=await env.DB.get('vapid','json');if(!v&&make){const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']);v={pub:b64(await crypto.subtle.exportKey('raw',k.publicKey)),jwk:await crypto.subtle.exportKey('jwk',k.privateKey)};await env.DB.put('vapid',JSON.stringify(v))}return v}
async function web(env,db,text){const subs=(await db.prepare('SELECT endpoint FROM push LIMIT 10').all()).results;if(!subs.length)return 0;const v=await vapid(env);if(!v)return 0;
 await db.prepare("INSERT OR REPLACE INTO meta VALUES('alert',?)").bind(text).run(); // the panel's worker reads this when it wakes
 const key=await crypto.subtle.importKey('jwk',v.jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);let n=0;
 await Promise.all(subs.map(async({endpoint})=>{const h=b64(te.encode('{"typ":"JWT","alg":"ES256"}'))+'.'+b64(te.encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1e3)+43200,sub:env.SITE||'https://designmasters.pages.dev'}))),s=b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,te.encode(h)));
  const r=await fetch(endpoint,{method:'POST',headers:{authorization:`vapid t=${h}.${s}, k=${v.pub}`,ttl:'86400',urgency:'high'}}).catch(()=>null);if(r&&(r.status==404||r.status==410))await db.prepare('DELETE FROM push WHERE endpoint=?').bind(endpoint).run();else if(r?.ok)n++}));return n}
export const telegram=(token,method,body)=>fetch(`https://api.telegram.org/bot${token}/${method}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body||{})}).then(r=>r.json());
/** Never fails and never holds up the customer. The text holds no phone number or email. */
export async function notify(env,text){let n=0;try{n+=await web(env,await sql(env),text)}catch(e){console.error('push',e)}
 try{const g=await env.DB.get('tg','json');if(g?.token&&g.chat){const r=await telegram(g.token,'sendMessage',{chat_id:g.chat,text});if(r.ok)n++}}catch(e){console.error('telegram',e)}return n}
