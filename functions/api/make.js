// The ad maker. A product photo goes into a scene; the page writes the words itself, so spelling stays right. Photos are not stored, only a daily count is.
import {json,role,sameSite,site} from '../_lib/util.js';import {sql,T} from '../_lib/store.js';import {ADS,scenePrompt} from '../../lib/ads.js';
const SIZE={sq:[1024,1024],po:[960,1200],st:[768,1344]},WRITE=['@cf/meta/llama-4-scout-17b-16e-instruct','@cf/mistralai/mistral-small-3.1-24b-instruct'];
const day=()=>new Date(Date.now()+216e5).toISOString().slice(0,10);
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].slice(0,9).map(b=>b.toString(16).padStart(2,'0')).join('');
/** Counts per visitor, per connection (many phones share one) and for the whole site. */
async function room(env,request,id,kind,each,all){const D=await sql(env),d=day();
 const me=[kind+'v'+await hash(d+id),kind+'i'+await hash(d+(request.headers.get('cf-connecting-ip')||'')),kind+'all'],R=await D.batch(me.map(w=>D.prepare('SELECT n FROM made WHERE d=? AND who=?').bind(d,w))),n=R.map(r=>r.results[0]?.n||0);
 if(n[2]>=all)return 'full';if(n[0]>=each||n[1]>=each*8)return 'limit';
 await D.batch([...me.map(w=>D.prepare('INSERT INTO made(d,who,n) VALUES(?,?,1) ON CONFLICT(d,who) DO UPDATE SET n=n+1').bind(d,w)),D.prepare("DELETE FROM made WHERE d<? AND who NOT LIKE '%all'").bind(d)]);return ''}
export async function onRequestPost({request,env}){
 if(!sameSite(request))return json({e:'origin'},403);if(!env.AI)return json({e:'off'},503);if(+request.headers.get('content-length')>700000)return json({e:'size'},413);
 const [who,y]=await Promise.all([role(request,env),site(env)]),M=y.make;if(!M.on&&!who)return json({e:'off'},503);
 if(/json/.test(request.headers.get('content-type')||'')){const q=await request.json().catch(()=>({})),name=T(q.name,60).replace(/[<>"]/g,'');if(!name)return json({e:'no'},400);if(!who){const e=await room(env,request,T(q.id,60),'w',20,300);if(e)return json({e},429)}
  const bn=q.lang!='en';for(const m of WRITE)try{const r=await env.AI.run(m,{messages:[{role:'system',content:`You write short advertising words for a small shop in Bangladesh. Answer with JSON only: {"list":[{"head":"","sub":""},{"head":"","sub":""},{"head":"","sub":""}]}. Three different ideas for the product. head: 2 to 4 words, concrete and warm. sub: 4 to 8 words, one real benefit. ${bn?'Write simple, natural, correct everyday Bangla in Bangla script.':'Write plain natural English.'} No price, no emoji, no exclamation mark, no medical claims, no "best" or "number one", nothing that may be untrue.`},{role:'user',content:`Product: ${name}. What is written now: ${T(q.about,160)}`}],max_tokens:500,temperature:.7});
   let d=r?.response??r?.choices?.[0]?.message?.content;if(typeof d=='string')d=JSON.parse(d.match(/\{[\s\S]*\}/)[0]);const list=(d.list||[]).map(x=>({head:T(x.head,60).replace(/[<>।!.]+$/g,''),sub:T(x.sub,90).replace(/[<>।!.]+$/g,'')})).filter(x=>x.head&&(!bn||/[\u0980-\u09ff]/.test(x.head))).slice(0,3);if(list.length)return json({list})}catch(e){console.error('ad words',String(e).slice(0,200))}
  return json({e:'off'},503)}
 const q=await request.formData().catch(()=>null),pic=q?.get('pic'),k=q?.get('k'),size=SIZE[q?.get('size')]?q.get('size'):'sq',s=ADS.find(a=>a.k==k&&!M.off.includes(k))||M.own.find(a=>a.k==k);
 if(!s||!pic?.size||pic.size>4e5||!/^image\/(jpeg|png|webp)$/.test(pic.type))return json({e:'no'},400);
 if(!who){const e=await room(env,request,T(q.get('id'),60),'p',M.each,M.day);if(e)return json({e},429)}
 const f=new FormData(),[w,h]=SIZE[size];f.append('prompt',scenePrompt(s,size));f.append('width',w);f.append('height',h);f.append('input_image_0',pic);
 try{const r=new Response(f),o=await env.AI.run('@cf/black-forest-labs/flux-2-klein-4b',{multipart:{body:r.body,contentType:r.headers.get('content-type')}});
  return new Response(Uint8Array.from(atob(o.image),c=>c.charCodeAt(0)),{headers:{'content-type':'image/jpeg','cache-control':'no-store'}})}catch(e){const t=String(e);console.error('make',t.slice(0,300));return json({e:/neuron|allocation|4006|3036/i.test(t)?'full':'off'},503)}}
