import {json,authed,sameSite,mac} from '../../_lib/util.js';
// A second password that opens only the orders. Kept as a keyed fingerprint, never as text.
export async function onRequestPost({request,env}){if(!sameSite(request)||!await authed(request,env))return json({e:'লগইন করুন'},401);const p=(await request.json().catch(()=>({}))).password;
 if(!p){await env.DB.delete('staff');return json({ok:1})}if(typeof p!='string'||p.length<10||p.length>200)return json({e:'কমপক্ষে ১০ অক্ষর দিন'},400);if(p===env.ADMIN_PASSWORD)return json({e:'নিজের পাসওয়ার্ডটি স্টাফকে দেওয়া যাবে না'},400);
 await env.DB.put('staff',await mac(env,'staff|'+p));return json({ok:1})}
