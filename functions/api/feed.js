import {json,feed} from '../_lib/util.js';import {live,tip,today} from '../../lib/page.js';import {extra} from '../_lib/store.js';
// For the app: only what is already published, plus today's tip and the newest posts from the Facebook page.
export async function onRequestGet({env}){const [f,x]=await Promise.all([feed(env),extra(env)]),d=today();return json({updated:f.updated,day:d,tip:tip(f,d),tips:f.tips,guides:live(f,d).slice(0,60),works:f.works,posts:x.posts.slice(0,30),reviews:x.reviews.slice(0,20)},200,{'cache-control':'public, max-age=300'})}
