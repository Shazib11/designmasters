import {json,authed,sameSite} from '../../_lib/util.js';
// Receives one JPEG, or a PNG for logos, that the panel has already made smaller, and returns its address.
export async function onRequestPost({request,env}){
 if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);
 if(+request.headers.get('content-length')>3e6)return json({e:'ছবিটি বেশি বড়'},413);
 const b=new Uint8Array(await request.arrayBuffer());const png=b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71;if(b.length>3e6||!(b[0]===255&&b[1]===216&&b[2]===255)&&!png)return json({e:'JPG ছবি লাগবে'},400);
 const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');
 await env.DB.put('p:'+h,b);return json({url:`/photo/${h}.${png?'png':'jpg'}`})}
