import {content,feed} from './_lib/util.js';
import {page,sitemap,rss,today} from '../lib/page.js';
import {extra} from './_lib/store.js';import {sync} from './_lib/facebook.js';
import {VER,SITE} from '../lib/version.js';
const H={'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=120','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','x-frame-options':'DENY','strict-transport-security':'max-age=31536000'};
let asked=0; // each visit may also start the hourly look at the Facebook page
export async function onRequest(x){
 const {request,env}=x,u=new URL(request.url),p=u.pathname;
 if(request.method!='GET'&&request.method!='HEAD')return new Response('Method not allowed',{status:405});
 // Any file that exists is served as it is (pictures, fonts, admin panel).
 if(/\.(?!html$)[a-z0-9]+$/i.test(p)&&!/^\/(bn\/)?(sitemap|feed)\.xml$/.test(p)||p.startsWith('/admin'))return x.next();
 if(p.length>1&&p.endsWith('/')||p.endsWith('.html'))return Response.redirect(u.origin+(p.replace(/(\/index)?\.html$/,'').replace(/\/+$/,'')||'/')+u.search,301);
 const site=env.SITE||SITE,d=today();
 try{const [c,f,x1]=await Promise.all([content(env),feed(env),extra(env)]);if(Date.now()-asked>6e5){asked=Date.now();x.waitUntil(sync(env).catch(e=>console.error(e)))}
  if(p=='/sitemap.xml')return new Response(sitemap(c,f,d,site,x1),{headers:{...H,'content-type':'application/xml; charset=utf-8'}});
  if(p=='/feed.xml'||p=='/bn/feed.xml')return new Response(rss(f,d,site,p[1]=='b'?'bn':'en'),{headers:{...H,'content-type':'application/rss+xml; charset=utf-8'}});
  const r=page({path:p,c,f,d,site,ver:VER,x:x1});return new Response(r.html,{status:r.status,headers:p.endsWith('/track')?{...H,'cache-control':'no-store'}:H})}
 catch(e){console.error(e);return x.next()}} // the backup copy from the last build
