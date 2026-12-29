// node build.mjs            -> dist/ for Cloudflare Pages (pictures, styles, admin panel and a backup copy of every page)
// node build.mjs --preview  -> preview/*.html, one self-contained file each
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
import {page,routes,today} from './lib/page.js';import {ADS,SHELVES} from './lib/ads.js';
const R=f=>fs.readFileSync(f,'utf8'),c=JSON.parse(R('content/default.json')),f=JSON.parse(R('content/feed.json')),css=R('src/site.css'),js=R('src/site.js');
const site=process.env.SITE||'https://designmasters.pages.dev',ver=createHash('sha256').update(css+js+R('src/track.js')+R('src/tool.js')+R('src/ads.js')+['guest','stories','ivpal','ads'].map(x=>R('lib/'+x+'.js')).join('')+fs.readdirSync('src/invite').map(x=>R('src/invite/'+x)).join('')).digest('hex').slice(0,10),d=today();
if(process.argv.includes('--preview')){
 fs.rmSync('preview',{recursive:true,force:true});fs.mkdirSync('preview');const b=(f,t)=>`data:${t};base64,`+fs.readFileSync('public'+f).toString('base64');
 for(const [n,p] of [['index','/'],['bn','/bn'],['start','/start'],['bd','/bd']]){
  let h=page({path:p,c,f,d,site,ver,prev:true}).html;const st=css.replace(/url\((\/img\/[^)]+)\)/g,(m,x)=>`url(${b(x,x.endsWith('svg')?'image/svg+xml':'image/webp')})`).replace(/url\((\/fonts\/[^)]+)\)/g,(m,x)=>n=='index'||n=='start'?(/bengali-[45]00|tiro/.test(x)?m:`url(${b(x,'font/woff2')})`):`url(${b(x,'font/woff2')})`);
  h=h.replace(/<link rel="(icon|apple-touch-icon|preload|alternate)"[^>]*>/g,'').replace(/<link rel="stylesheet"[^>]*>/,()=>`<style>${st}</style>`).replace(/<script src="\/site\.js[^>]*><\/script>/,()=>`<script>${js}</script>`)
   .replace(/src="(\/img\/[^"?]+)[^"]*"/g,(_,x)=>`src="${b(x,x.endsWith('svg')?'image/svg+xml':'image/webp')}"`).replace(/href="\/(?!\/)/g,`target="_blank" rel="noopener" href="${site}/`);
  fs.writeFileSync(`preview/${n}.html`,h)}
}else{
 fs.writeFileSync('lib/version.js',`// Written by build.mjs\nexport const VER='${ver}',SITE='${site}';\n`);
 fs.rmSync('dist',{recursive:true,force:true});fs.cpSync('public','dist',{recursive:true});
 fs.copyFileSync('src/admin.html','dist/admin.html');fs.writeFileSync('dist/admin.js',`const ADL=${JSON.stringify(ADS.map(a=>[a.k,a.c,a.bn]))},ADC=${JSON.stringify(SHELVES)};\n`+R('src/admin.js'));
 fs.writeFileSync('dist/site.css',css);fs.writeFileSync('dist/site.js',js);for(const x of ['track.js','tool.js','admin-sw.js'])fs.copyFileSync('src/'+x,'dist/'+x);
 const J=n=>n.map(x=>R('src/invite/'+x+'.js')).join('\n;\n'),lib=n=>R('lib/'+n+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'');fs.writeFileSync('dist/invite.js','const {STORY,GROUPS,EVENTS,BLESS,LOOKS,shelf}=(()=>{'+lib('stories')+'\nreturn {STORY,GROUPS,EVENTS,BLESS,LOOKS,shelf}})();\n'+J(['tr','engine','draw','designs','stories','core','studio']));fs.writeFileSync('dist/invite-maker.js',"'use strict';\nconst GP=(()=>{"+lib('ivpal')+'\n'+lib('guest')+"\nreturn {view,when,HEAD}})();\n"+R('src/invite/maker.js'));fs.writeFileSync('dist/ads.js',"'use strict';\nconst {ADS,SHELVES,SIZES,place,chatPrompt}=(()=>{"+lib('ads')+"\nreturn {ADS,SHELVES,SIZES,place,chatPrompt}})();\n"+R('src/ads.js'));fs.writeFileSync('dist/guest.js',R('src/invite/guest.js'));fs.writeFileSync('dist/invite.css',R('src/invite/fonts.css'));fs.writeFileSync('dist/guest.css',R('src/invite/fonts.css')+R('src/invite/guest.css').replace(/\/\*.*?\*\//g,''));fs.copyFileSync('src/invite/mp4-muxer.min.js','dist/mp4.js');fs.copyFileSync('src/invite/qr.js','dist/qr.js');
 const all=routes(c,f,d);for(const p of [...all.map(x=>x||'/'),...all.map(x=>'/bn'+x),'/start','/bd','/404','/track','/bn/track']){const o='dist'+(p=='/'?'/index':p)+'.html';fs.mkdirSync(path.dirname(o),{recursive:true});fs.writeFileSync(o,page({path:p,c,f,d,site,ver}).html)}
 fs.writeFileSync('dist/_headers',`/ads.js\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/img/*\n  Cache-Control: public, max-age=604800\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/site.*\n  Cache-Control: public, max-age=31536000, immutable\n/invite*\n  Cache-Control: public, max-age=86400\n/guest.*\n  Cache-Control: public, max-age=31536000, immutable\n/music/*\n  Cache-Control: public, max-age=2592000\n/mp4.js\n  Cache-Control: public, max-age=604800\n/admin*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n`);
 fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:['/img/*','/fonts/*','/site.css','/site.js','/admin','/admin.js','/admin-sw.js','/track.js','/tool.js','/ads.js','/invite.js','/invite-maker.js','/guest.js','/guest.css','/music/*','/invite.css','/mp4.js','/qr.js','/admin.webmanifest']}));
 fs.writeFileSync('dist/robots.txt',`User-agent: *\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
}
console.log('built',ver);
