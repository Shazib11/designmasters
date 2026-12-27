import {json,ready,same,cookie,limit,sameSite,authed} from '../../_lib/util.js';
export const onRequestGet=async({request,env})=>json({in:await authed(request,env),ready:ready(env)});
export async function onRequestPost({request,env}){
 if(!sameSite(request))return json({e:'অনুমতি নেই'},403);
 if(!ready(env))return json({e:!env.DB?'KV স্টোর "DB" যুক্ত নেই। Cloudflare-এ যুক্ত করুন।':'Cloudflare-এ ADMIN_PASSWORD দিন, কমপক্ষে ১২ অক্ষর।'},503);
 const l=await limit(request,'login',6);if(l.locked)return json({e:'অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে চেষ্টা করুন।'},429);
 const p=(await request.json().catch(()=>({})))?.password;
 if(typeof p!='string'||p.length>200||!await same(env,p,env.ADMIN_PASSWORD)){await l.hit();return json({e:'পাসওয়ার্ড মেলেনি'},401)}
 return json({ok:1},200,{'set-cookie':await cookie(env)})}
export const onRequestDelete=({request})=>sameSite(request)?json({ok:1},200,{'set-cookie':'__Host-dm=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict'}):json({},403);
