import {json} from '../_lib/util.js';import {sync} from '../_lib/facebook.js';
import {sql} from '../_lib/store.js';
// Old orders and the records of expired files leave by themselves, as the privacy page promises.
async function tidy(env){const db=await sql(env),old=Date.now()-730*864e5;await db.batch([db.prepare('DELETE FROM messages WHERE oid IN (SELECT id FROM orders WHERE t<?)').bind(old),db.prepare('DELETE FROM orders WHERE t<?').bind(old),db.prepare('DELETE FROM files WHERE t<?').bind(Date.now()-45*864e5)])}
// Called every hour by the timer. Harmless for anyone to open: the real work runs at most once an hour.
export async function onRequestGet({env}){await tidy(env).catch(e=>console.error(e));const r=await sync(env).catch(()=>({error:1}));return json({ok:!r.error})}
