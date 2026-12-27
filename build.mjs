// node build.mjs            -> dist/ for Cloudflare Pages
// node build.mjs --preview  -> preview/*.html, one self-contained file each
import fs from 'node:fs';
const prev=process.argv.includes('--preview'),out=prev?'preview':'dist',R=f=>fs.readFileSync(f,'utf8');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const content=JSON.parse(R('content/default.json')),css=R('src/site.css'),js=R('src/site.js');
const S={en:{f_pack:'Package',f_name:'Your name',f_contact:'WhatsApp or email',f_files:'Link to your photos',f_files2:'optional, you can also send them on WhatsApp',f_note:'What should we know?',f_opt:'optional',f_ph:'What you sell, where you will use the images, any style you like',f_pay:'How you would like to pay',f_total:'Package price',f_send:'Send order',f_safe:'No payment now. We confirm the price and date first.',w_mail:'Email',
 h_nav:'Main',h_menu:'Menu',cta:'See packages',l_title:'Your next product photo could be the good one',l_text:'Send one plain photo and see what we do with it.',l_btn:'Try one photo free',l_wa:'Talk on WhatsApp',
 f_about:'Photo editing and design for online stores, brands and photographers.',f_serv:'Services',f_links:'Design Masters',f_cont:'Contact',f_up:'Upwork profile',f_app:'Android app',f_addr:'Gulshan 2, Dhaka, Bangladesh',f_year:'2026',f_top:'Back to top',priv:'Privacy policy',other:['/bd','বাংলা'],
 nav:[['#work','Work'],['#packages','Packages'],['#how','How it works'],['#order','Contact']],marq:['Product photos','AI model photos','Social media design','Wedding editing','Branding','Packaging']},
bn:{f_pack:'প্যাকেজ',f_name:'আপনার নাম',f_contact:'মোবাইল / WhatsApp নম্বর',f_files:'ছবির লিংক',f_files2:'না থাকলে WhatsApp-এ পাঠাবেন',f_note:'কী ধরনের কাজ চান?',f_opt:'না লিখলেও চলবে',f_ph:'কী বিক্রি করেন, ছবি কোথায় ব্যবহার করবেন',f_pay:'কীভাবে টাকা দেবেন',f_total:'প্যাকেজের দাম',f_send:'অর্ডার পাঠান',f_safe:'এখন কোনো টাকা লাগবে না। আগে দাম ও তারিখ নিশ্চিত করা হবে।',w_mail:'ইমেইল',
 h_nav:'মেনু',h_menu:'মেনু',cta:'প্যাকেজ দেখুন',l_title:'আপনার পরের ছবিটাই হোক সেরা ছবি',l_text:'একটি সাধারণ ছবি পাঠান, আমরা কী করতে পারি দেখুন।',l_btn:'একটি ছবি ফ্রি এডিট করান',l_wa:'WhatsApp-এ কথা বলুন',
 f_about:'অনলাইন শপ, ব্র্যান্ড ও ফটোগ্রাফারদের জন্য ছবি এডিটিং ও ডিজাইন।',f_serv:'সেবা',f_links:'Design Masters',f_cont:'যোগাযোগ',f_up:'Upwork প্রোফাইল',f_app:'অ্যান্ড্রয়েড অ্যাপ',f_addr:'গুলশান ২, ঢাকা',f_year:'২০২৬',f_top:'ওপরে যান',priv:'প্রাইভেসি পলিসি',other:['/','English'],
 nav:[['#work','কাজের নমুনা'],['#packages','প্যাকেজ'],['#order','অর্ডার']],marq:['প্রোডাক্ট ফটো','AI মডেল ফটো','সোশ্যাল মিডিয়া ডিজাইন','ওয়েডিং এডিটিং','ব্র্যান্ডিং','প্যাকেজিং']}};
const face=(f,w,n,u)=>`@font-face{font-family:"${f}";font-weight:${w};font-display:swap;src:url(${prev?`data:font/woff2;base64,${fs.readFileSync(`public/fonts/${n}.woff2`).toString('base64')}`:`/fonts/${n}.woff2`}) format("woff2")${u?`;unicode-range:${u}`:''}}`;
const BN='U+951-952,U+964-965,U+980-9FE,U+200C-200D,U+25CC';
const fonts=l=>`${prev?'':`<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/${l=='bn'?'tiro-bangla-bengali-400-normal':'bodoni-moda-latin-500-normal'}.woff2">`}<style>${face('Bodoni Moda',500,'bodoni-moda-latin-500-normal')+[400,500,600].map(w=>face('Hanken Grotesk',w,`hanken-grotesk-latin-${w}-normal`)).join('')+(!prev||l=='bn'?[400,500,600].map(w=>face('Hind Siliguri',w,`hind-siliguri-bengali-${w}-normal`,BN)).join('')+face('Tiro Bangla',400,'tiro-bangla-bengali-400-normal',BN):'')}</style>`;
const data=f=>{const e=f.split('.').pop();return `data:image/${e=='svg'?'svg+xml':'jpeg'};base64,`+fs.readFileSync('public'+f).toString('base64')};
const SITE=process.env.SITE||'https://designmasters.pages.dev';
for(const n of ['index','start','bd','privacy']){
 let h=R(`src/${n}.html`);const m=JSON.parse(h.match(/^<!--(.*?)-->/)[1]);h=h.replace(/^<!--.*?-->\n/,'');const s=S[m.lang];
 const sub=n=='privacy',at=u=>sub?'/'+u:u,nav=s.nav.filter(([u])=>n!='start'||u!='#how').map(([u,t],i)=>`<a href="${at(u)}" style="--i:${i}">${t}</a>`).join('');
 const mq=s.marq.map(x=>`<span>${x}</span>`).join('');
 const parts={ways:R('src/_ways.html'),order:R('src/_order.html'),first:m.first?` data-first="${m.first}"`:'',head:R('src/_head.html').replace(/<div class="intro.*?<\/div>\n/s,x=>n=='index'?x:''),nav,home:sub?'/':'#top',ctaAttr:`href="${at('#packages')}"`,
  marq:`<div class="marq" aria-hidden="true"><div>${mq}${mq}</div></div>`,foot:sub?R('src/_foot.html').replace(/<section class="last">.*?<\/section>\n/s,''):R('src/_foot.html'),flinks:s.nav.filter(([u])=>n!='start'||u!='#how').map(([u,t])=>`<li><a href="${at(u)}">${t}</a></li>`).join(''),
  legal:prev?'':`<a href="/privacy">${s.priv}</a><a href="${s.other[0]}" lang="${m.lang=='en'?'bn':'en'}">${s.other[1]}</a>`};
 for(let i=0;i<4;i++)h=h.replace(/\{\{(\w+)\}\}/g,(_,k)=>parts[k]??s[k]??(()=>{throw k})());
 const url=SITE+(n=='index'?'/':'/'+n);
 let page=`<!DOCTYPE html>
<html lang="${m.lang}" class="nojs" data-page="${m.page}"${prev?' data-preview="1"':''}><head><meta charset="utf-8"><script>document.documentElement.className="js"</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>${m.title}</title>
<meta name="description" content="${m.desc}">${prev?`<meta name="claude:search" content="Website page for a photo editing and design studio, with before and after sliders, priced packages and an order form. ${m.desc}">`:`
<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${m.title}"><meta property="og:description" content="${m.desc}"><meta property="og:image" content="${SITE}/img/og-${m.lang}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/img/icon.png"><link rel="apple-touch-icon" href="/img/icon.png">`}<meta name="theme-color" content="#e01a22">
${fonts(m.lang)}
<style>${css}</style></head><body${n=='privacy'?'':' class="bar"'}>
${h}<script type="application/json" id="content">${JSON.stringify(content).replace(/</g,'\\u003c')}</script><script>${js}</script></body></html>`;
 if(prev)page=page.replace(/src="(\/img\/[^"]+)"/g,(_,f)=>`src="${data(f)}"`);
 fs.writeFileSync(`${out}/${n}.html`,page)}
if(!prev){fs.cpSync('public','dist',{recursive:true});fs.copyFileSync('src/admin.html','dist/admin.html');
 fs.writeFileSync('dist/_headers',`/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/img/*\n  Cache-Control: public, max-age=604800\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/admin*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n`);
 fs.writeFileSync('dist/robots.txt','User-agent: *\nDisallow: /admin\n')}
console.log('built',out);
