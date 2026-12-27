// A tiny timer on Cloudflare. Every hour it asks the website to look at the Facebook page.
export default{async scheduled(e,env,c){c.waitUntil(fetch('https://designmasters.pages.dev/api/sync').then(r=>console.log(r.status)))},fetch:()=>new Response('ok')};
