import {json,content} from '../_lib/util.js';import {deals} from '../../lib/deal.js';import {today} from '../../lib/page.js';
// Codes that are not advertised, and the payment numbers, stay out of the public answer.
export async function onRequestGet({env}){const c=await content(env),{coupons,payto,...s}=c.settings,o=deals(c.settings,today()).find(x=>x.show);
 return json({...c,services:c.services.filter(v=>!v.hide),settings:{...s,...(o?{offer:{code:o.code,pct:o.pct,ends:o.ends||'',en:o.en,bn:o.bn}}:{})}},200,{'cache-control':'public, max-age=60'})}
