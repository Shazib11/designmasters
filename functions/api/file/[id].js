import {sql} from '../../_lib/store.js';
// The address itself is the key: 32 random characters, shown only to the customer and the studio. Files are deleted after 45 days.
export async function onRequestGet({params,env,request}){
 const no=()=>new Response('Not found',{status:404});if(!/^[a-f0-9]{32}$/.test(params.id))return no();
 const f=await (await sql(env)).prepare('SELECT name,type FROM files WHERE id=?').bind(params.id).first(),b=f&&await env.DB.get('u:'+params.id,'stream');if(!b)return no();
 const see=/^image\/(jpeg|png|webp)$/.test(f.type)&&!new URL(request.url).searchParams.has('get'),ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/tiff':'tif','image/vnd.adobe.photoshop':'psd','application/pdf':'pdf','application/zip':'zip'}[f.type],name=f.name.replace(/\.[a-z0-9]{2,5}$/i,'')+'.'+ext;
 return new Response(b,{headers:{'content-type':see?f.type:'application/octet-stream','content-disposition':`${see?'inline':'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`,'cache-control':'private, max-age=86400','x-content-type-options':'nosniff','x-robots-tag':'noindex','content-security-policy':"default-src 'none'"}})}
