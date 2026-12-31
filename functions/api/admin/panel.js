// Key with a long life and today's numbers for the Vatara Basi control panel. Owner only.
import {json,authed,sameSite,cookie} from '../../_lib/util.js';import {sql} from '../../_lib/store.js';
export async function onRequestPost({request,env}){
 if(!sameSite(request))return json({},403);if(!await authed(request,env))return json({e:'লগইন করুন'},401);
 const d=await request.json().catch(()=>({}));if(d.do=='link')return json({token:(await cookie(env,'a',365)).split(';')[0]});if(d.do=='unlink')return json({ok:1});
 const x=await (await sql(env)).prepare("SELECT (SELECT COUNT(*) FROM orders WHERE status='new') a,(SELECT COUNT(*) FROM orders WHERE status IN('confirmed','working')) b").first();
 return json({n:[['নতুন অর্ডার',x.a,1],['কাজ চলছে',x.b]]})}
