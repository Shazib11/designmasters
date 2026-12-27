import {json,feed} from '../_lib/util.js';
import {live,tip,today} from '../../lib/page.js';
// For the app: only what is already published, plus today's tip.
export async function onRequestGet({env}){const f=await feed(env),d=today();return json({updated:f.updated,day:d,tip:tip(f,d),tips:f.tips,guides:live(f,d).slice(0,60),works:f.works},200,{'cache-control':'public, max-age=300'})}
