// Read only, for a short time: the sample scenes, so they can be copied into public/img/ads.
import {ADS} from '../../lib/ads.js';
export async function onRequestGet({env,params}){const f=String(params.f),n=f.match(/^sheet(\d)$/);
 if(n)return new Response(`<!doctype html><meta name="robots" content="noindex"><style>body{margin:0;width:1470px;display:flex;flex-wrap:wrap}img{width:490px;height:490px;display:block}</style>${ADS.slice(n[1]*6,n[1]*6+6).map(a=>`<img src="/ads/${a.k}.jpg" alt="${a.k}">`).join('')}`,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});
 const s=ADS.find(a=>a.k+'.jpg'==f),b=s&&await env.DB.get('ad:'+s.k,'arrayBuffer');return b?new Response(b,{headers:{'content-type':'image/jpeg','cache-control':'public, max-age=3600'}}):new Response('Not found',{status:404})}
