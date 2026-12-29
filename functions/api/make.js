// Puts a product photo into an ad scene. No words are drawn here: the page writes the text itself, so spelling stays right.
import {json,limit,role,sameSite} from '../_lib/util.js';
const SIZE={sq:[1024,1024],po:[960,1200],st:[768,1344]};
export async function onRequestPost({request,env}){
 if(!sameSite(request))return json({e:'origin'},403);const own=await role(request,env)=='admin',l=await limit(request,'make',12);if(!own&&l.locked)return json({e:'limit'},429);if(+request.headers.get('content-length')>900000)return json({e:'size'},413);if(!env.AI)return json({e:'off'},503);
 const q=await request.formData().catch(()=>null),pic=q?.get('pic'),scene=String(q?.get('scene')||'').slice(0,900),[w,h]=SIZE[q?.get('size')]||SIZE.sq;if(!pic?.size||!/^image\/(jpeg|png|webp)$/.test(pic.type))return json({e:'no'},400);
 if(!own)await l.hit();
 const f=new FormData();f.append('prompt',scene);f.append('width',w);f.append('height',h);f.append('input_image_0',pic);
 try{const r=new Response(f),o=await env.AI.run('@cf/black-forest-labs/flux-2-klein-4b',{multipart:{body:r.body,contentType:r.headers.get('content-type')}});
  return new Response(Uint8Array.from(atob(o.image),c=>c.charCodeAt(0)),{headers:{'content-type':'image/jpeg','cache-control':'no-store'}})}catch(e){console.error('make',String(e).slice(0,300));return json({e:'off'},503)}}
