// Temporary: makes the sample scenes once and keeps them until they are copied into the site.
import {json} from '../_lib/util.js';import {ADS,scenePrompt} from '../../lib/ads.js';
export async function onRequestPost({request,env}){const k=new URL(request.url).searchParams.get('k'),s=ADS.find(a=>a.k==k);if(!s)return json({e:'no'},404);if(await env.DB.get('ad:'+k,'arrayBuffer'))return json({ok:'have'});
 const f=new FormData();f.append('prompt',scenePrompt(s,'sq',s.prod));f.append('width','1024');f.append('height','1024');const r=new Response(f);
 try{const o=await env.AI.run('@cf/black-forest-labs/flux-2-klein-4b',{multipart:{body:r.body,contentType:r.headers.get('content-type')}});await env.DB.put('ad:'+k,Uint8Array.from(atob(o.image),c=>c.charCodeAt(0)),{expirationTtl:172800});return json({ok:1})}catch(e){return json({e:String(e).slice(0,200)},500)}}
