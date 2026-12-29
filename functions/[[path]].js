import {authed,content,feed,site as own} from './_lib/util.js';
import {page,sitemap,rss,today} from '../lib/page.js';
import {extra} from './_lib/store.js';import {sync} from './_lib/facebook.js';
import {VER,SITE} from '../lib/version.js';
const H={'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','x-frame-options':'DENY','strict-transport-security':'max-age=31536000'};
const S={at:0};
// Texts, guides and posts stay in memory. After half a minute they are read again in the background, while the visitor already has the page.
const load=env=>Promise.all([content(env),feed(env),extra(env),own(env)]);
async function data(x){const env=x.env,read=async()=>{const v=await load(env);S.v=v;S.at=Date.now();return v};if(!S.v)return read();if(Date.now()-S.at>3e4){S.at=Date.now();x.waitUntil(read().catch(e=>console.error(e)))}return S.v}
// Finished pages are also kept in Cloudflare's store in the visitor's city. Links from Facebook ads (?fbclid=...) share one copy.
// A save in the panel changes the stamp, so the next visitor gets the new page and not an old copy.
const stamp=async x=>{const [c,f,,y]=await data(x);return [c,f,y].map(d=>Date.parse(d.updated)||0).join('-')};
async function page0(x,u,p,make){const C=globalThis.caches?.default,key=new Request(`${u.origin}${p}?page=${VER}-${today()}-${await stamp(x)}`),hit=C&&await C.match(key).catch(()=>null),save=async()=>{const r=await make(),c=new Response(r.clone().body,r);c.headers.set('cache-control','public, max-age=3600');c.headers.set('x-made',Date.now());if(r.status==200&&C)await C.put(key,c);return r};
 if(!hit)return save();if(Date.now()-hit.headers.get('x-made')>6e4)x.waitUntil(save().catch(e=>console.error(e)));const r=new Response(hit.body,hit);r.headers.set('cache-control','public, max-age=60');r.headers.delete('x-made');return r}
let asked=0; // each visit may also start the hourly look at the Facebook page
export async function onRequest(x){
 const {request,env}=x,u=new URL(request.url),p=u.pathname;
 if(request.method!='GET'&&request.method!='HEAD')return new Response('Method not allowed',{status:405});
 // Any file that exists is served as it is (pictures, fonts, admin panel).
 if(/\.(?!html$)[a-z0-9]+$/i.test(p)&&!/^\/(bn\/)?(sitemap|feed)\.xml$/.test(p)||p.startsWith('/admin'))return x.next();
 if(/^\/dawat(\/|$)/.test(p))return Response.redirect(u.origin+(p.startsWith('/dawat/en')?'':'/bn')+'/invitation-maker',302); // short link, also used by the app
 if(p.length>1&&p.endsWith('/')||p.endsWith('.html'))return Response.redirect(u.origin+(p.replace(/(\/index)?\.html$/,'').replace(/\/+$/,'')||'/')+u.search,301);
 const site=env.SITE||SITE,d=today();
 if(Date.now()-asked>6e5){asked=Date.now();x.waitUntil(sync(env).catch(e=>console.error(e)))}
 // Links from the panel (?now) show the owner the saved state at once.
 const now=u.searchParams.has('now')&&await authed(request,env),raw={DB:env.DB&&{get:(k,o)=>env.DB.get(k,typeof o=='string'?o:o?.type)}};
 const make=async()=>{const [c,f,x1,y]=now?await Promise.all([content(raw),feed(raw),extra(env),own(raw)]):await data(x);
  if(p=='/sitemap.xml')return new Response(sitemap(c,f,d,site,x1,y),{headers:{...H,'content-type':'application/xml; charset=utf-8'}});
  if(p=='/feed.xml'||p=='/bn/feed.xml')return new Response(rss(f,d,site,p[1]=='b'?'bn':'en',c,y),{headers:{...H,'content-type':'application/rss+xml; charset=utf-8'}});
  const r=page({path:p,c,f,d,site,ver:VER,x:x1,y});return new Response(r.html,{status:r.status,headers:now||p.endsWith('/track')?{...H,'cache-control':'no-store'}:p.endsWith('/invitation-maker')?{...H,'x-frame-options':'SAMEORIGIN'}:p.endsWith('/design-maker')?{...H,'cross-origin-opener-policy':'same-origin','cross-origin-embedder-policy':'credentialless'}:H})}; // the maker also opens inside our own panel
 try{return now||p.endsWith('/track')?await make():await page0(x,u,p,make)}
 catch(e){console.error(e);return x.next()}} // the backup copy from the last build
