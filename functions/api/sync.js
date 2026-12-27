import {json} from '../_lib/util.js';import {sync} from '../_lib/facebook.js';
// Called every hour by the timer. Harmless for anyone to open: the real work runs at most once an hour.
export async function onRequestGet({env}){const r=await sync(env).catch(()=>({error:1}));return json({ok:!r.error})}
