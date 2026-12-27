import {json,limit} from '../_lib/util.js';import {sql,mine,saveFile} from '../_lib/store.js';
export async function onRequestPost({request,env}){
 const l=await limit(request,'up',60);if(l.locked)return json({e:'limit'},429);await l.hit();
 const id=new URL(request.url).searchParams.get('id'),r=await mine(request,env,id);if(!r)return json({e:'no'},404);
 const a=await saveFile(request,env,id,'c');if(a.ok)await (await sql(env)).prepare('UPDATE orders SET seen=0 WHERE id=?').bind(id).run();return a}
