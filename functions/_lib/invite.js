// Digital invitations: what is kept, and who may change it.
import {json,same,role,PHOTO} from './util.js';import {sql,rnd} from './store.js';
export const IID=/^[A-Z2-9]{8}$/,ikey=()=>rnd(20),iid=()=>rnd(8);
const TPL=/^[a-z]{3,12}$/,TYPES=['wedding','holud','mehendi','bou','anniv','birthday','onno','aqiqa','eid','event'],t=(v,n)=>typeof v=='string'?v.replace(/[<>\u0000-\u0009\u000b-\u001f]/g,'').trim().slice(0,n):'';
/** Rebuilds the invitation field by field, so nothing unexpected is ever stored. */
export function clean(d){if(!d||typeof d!='object')throw 'data';const date=t(d.date,10),time=t(d.time,5),map=t(d.map,400);if(!/^20\d\d-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date)))throw 'তারিখ ঠিক নেই';if(!t(d.a,60))throw 'নাম দিন';if(!TPL.test(d.tpl||'')||!TYPES.includes(d.type))throw 'design';
 return {type:d.type,tpl:d.tpl,lang:d.lang=='en'?'en':'bn',pal:Math.min(3,Math.max(0,d.pal|0)),skin:Math.min(3,Math.max(0,d.skin|0)),a:t(d.a,60),b:t(d.b,60),fa:t(d.fa,110),fb:t(d.fb,110),head:t(d.head,50),sub:t(d.sub,80),date,time:/^\d\d:\d\d$/.test(time)?time:'19:00',venue:t(d.venue,90),area:t(d.area,120),host:t(d.host,90),msg:t(d.msg,200),phone:t(d.phone,30),map:/^https:\/\/[^\s"'<>]+$/.test(map)?map:'',lines:t(d.lines,1600),tune:TPL.test(d.tune||'')?d.tune:'santoor',rsvp:d.rsvp!==false,photo:PHOTO.test(d.photo||'')?d.photo:'',back:PHOTO.test(d.back||'')?d.back:'',cover:PHOTO.test(d.cover||'')?d.cover:'',song:/^[a-f0-9]{24}$/.test(d.song||'')?d.song:''}}
export const find=async(env,id)=>IID.test(id||'')?(await sql(env)).prepare('SELECT * FROM invites WHERE id=?').bind(id).first():null;
/** The person who made it (with the private key) or the owner of the site. */
export async function may(request,env,r){const k=request.headers.get('x-invite-key')||'';if(k.length==20&&env.ADMIN_PASSWORD&&await same(env,r.key,k))return 'key';return await role(request,env)=='admin'?'admin':''}
export const out=(r,x={})=>json({id:r.id,t:r.t,paid:!!r.paid,views:r.views,d:JSON.parse(r.data),...x});
