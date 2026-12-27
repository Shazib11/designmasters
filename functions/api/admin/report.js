import {json,authed} from '../../_lib/util.js';import {sql} from '../../_lib/store.js';
// Accounts and customer list, both worked out from the orders.
export async function onRequestGet({request,env}){if(!await authed(request,env))return json({e:'লগইন করুন'},401);
 const r=(await (await sql(env)).prepare('SELECT id,t,status,who,cur,amt,paid,data FROM orders ORDER BY t DESC LIMIT 5000').all()).results.map(({data,...x})=>{const d=JSON.parse(data);return {...x,name:d.name,contact:d.contact,label:d.label,lang:d.lang,from:d.from,off:d.off||''}});return json({rows:r})}
