import {json,content} from '../_lib/util.js';
export const onRequestGet=async({env})=>json(await content(env),200,{'cache-control':'public, max-age=60'});
