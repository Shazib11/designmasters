export async function onRequestGet({params,env}){
 const m=/^([a-f0-9]{24})\.(jpg|png)$/.exec(params.id),b=m&&env.DB&&await env.DB.get('p:'+m[1],{type:'arrayBuffer',cacheTtl:86400});
 return b?new Response(b,{headers:{'content-type':m[2]=='png'?'image/png':'image/jpeg','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}}):new Response('Not found',{status:404})}
