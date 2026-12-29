// The sample scenes of the ad maker in full size. Read only: /ads/<key>.jpg
export async function onRequestGet({request,env,params,waitUntil}){
 const m=String(params.f).match(/^([a-z0-9]{2,20})\.jpg$/),C=caches.default,key=new Request(new URL(request.url).origin+'/ads/'+params.f);if(!m)return new Response('Not found',{status:404});
 const hit=await C.match(key).catch(()=>null);if(hit)return hit;
 const b=await env.DB.get('ads:'+m[1],'arrayBuffer');if(!b)return new Response('Not found',{status:404,headers:{'cache-control':'no-store'}});
 const r=new Response(b,{headers:{'content-type':'image/jpeg','cache-control':'public, max-age=2592000, immutable','x-content-type-options':'nosniff'}});waitUntil(C.put(key,r.clone()).catch(()=>{}));return r}
