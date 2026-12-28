// Fills the invitation form from a few lines of plain writing, or gives the other language. The person checks everything before it is used.
import {json,limit,role,sameSite} from '../_lib/util.js';import {EVENTS} from '../../lib/stories.js';
const TYPES=['wedding','holud','mehendi','bou','anniv','birthday','onno','aqiqa','eid','event'],MODELS=['@cf/meta/llama-4-scout-17b-16e-instruct','@cf/mistralai/mistral-small-3.1-24b-instruct'];
const FILL=(today,en)=>`You fill the form of an invitation maker from what a person in Bangladesh wrote. Today is ${today}. Answer with JSON only:
{"type":"","a":"","b":"","fa":"","fb":"","date":"YYYY-MM-DD","time":"HH:MM","venue":"","area":"","host":"","phone":"","msg":"","ev":[{"k":"","date":"YYYY-MM-DD","time":"HH:MM","venue":"","area":""}]}
type: one of ${TYPES.join(', ')} (bou = boubhat or reception, onno = annaprashan, anniv = anniversary, event = opening, party or reunion).
a: groom, child, family or shop name. b: bride (only for weddings). fa, fb: one line about the parents of a and of b. date, time (24 hours), venue, area: of the main event. host: who invites. msg: one warm sentence for the guests, at most 110 characters.
ev: the other events of the same wedding. k: one of ${Object.keys(EVENTS).join(', ')}.
All text in ${en?'natural English':'natural Bangla in Bangla script'}. Use only facts the person gave. Leave "" for anything not said. Never invent names, dates or places.`;
const TURN=to=>`Translate the values of this JSON into ${to=='en'?'natural English. Write Bangla names in Latin letters the usual way':'natural Bangla in Bangla script. Write names in Bangla letters'}. Keep the same keys and the same number of items. Answer with the JSON only.`;
const S=(v,n)=>typeof v=='string'?v.replace(/[<>\u0000-\u0009\u000b-\u001f]/g,'').trim().slice(0,n):'',D=v=>/^20\d\d-\d\d-\d\d$/.test(v||'')&&!isNaN(Date.parse(v))?v:'',H=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||'')?v:'';
const read=r=>{let d=r?.response??r?.choices?.[0]?.message?.content;if(typeof d=='string'){try{d=JSON.parse(d.match(/\{[\s\S]*\}/)[0])}catch{return null}}return d&&typeof d=='object'&&!Array.isArray(d)?d:null};
export async function onRequestPost({request,env}){
 if(!sameSite(request))return json({e:'origin'},403);const own=await role(request,env)=='admin',l=await limit(request,'invai',12);if(!own&&l.locked)return json({e:'limit'},429);if(+request.headers.get('content-length')>12000)return json({e:'size'},413);
 const q=await request.json().catch(()=>null);if(!q)return json({e:'no'},400);if(!env.AI)return json({e:'off'},503);if(!own)await l.hit();
 const turn=q.turn&&typeof q.turn=='object',to=q.to=='en'?'en':'bn',text=turn?JSON.stringify(q.turn).slice(0,6000):S(q.story,1500);if(text.length<8)return json({e:'no'},400);
 for(const m of MODELS)try{const o=read(await env.AI.run(m,{messages:[{role:'system',content:turn?TURN(to):FILL(new Date(Date.now()+216e5).toISOString().slice(0,10),q.lang=='en')},{role:'user',content:text}],max_tokens:1400,temperature:.1}));if(!o)continue;
  if(turn){const r={};for(const [k,n] of [['a',60],['b',60],['fa',110],['fb',110],['head',50],['sub',80],['venue',90],['area',120],['host',90],['msg',200],['long',2500]])r[k]=q.turn[k]?S(o[k],n):'';r.ev=(Array.isArray(q.turn.ev)?q.turn.ev:[]).slice(0,6).map((_,i)=>({venue:S(o.ev?.[i]?.venue,90),area:S(o.ev?.[i]?.area,120)}));if(r.a)return json(r);continue}
  return json({type:TYPES.includes(o.type)?o.type:'',a:S(o.a,60),b:S(o.b,60),fa:S(o.fa,110),fb:S(o.fb,110),date:D(o.date),time:H(o.time),venue:S(o.venue,90),area:S(o.area,120),host:S(o.host,90),phone:S(o.phone,30),msg:S(o.msg,200),ev:(Array.isArray(o.ev)?o.ev:[]).filter(e=>e&&Object.hasOwn(EVENTS,e.k||'')).slice(0,6).map(e=>({k:e.k,date:D(e.date),time:H(e.time)||'19:00',venue:S(e.venue,90),area:S(e.area,120)}))})}catch(e){console.error('invite ai',m,String(e).slice(0,200))}
 return json({e:'off'},503)}
