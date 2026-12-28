// The owner picks one color. The lighter and darker versions come from it, so text always stays readable.
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const lum=a=>{const [r,g,b]=a.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},con=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
const until=(c,to,on,min)=>{for(let t=0;t<=1;t+=.04){const m=mix(c,to,t);if(con(m,on)>=min)return m}return to};
const W=[255,255,255],K=[0,0,0],N=[36,30,31];
export const ownColor=k=>/^#[0-9a-f]{6}$/i.test(k?.color||'')&&k.color.toLowerCase()!='#e81c23';
export const brand=k=>ownColor(k)?hex(until(rgb(k.color),K,W,4.5)):'#e81c23';
export function lookCss(k){if(!ownColor(k))return '';const c=rgb(brand(k)),deep=hex(until(c,K,W,6.5));
 return `:root{--red:${hex(c)};--hot:${hex(mix(c,W,.12))};--acc:${hex(until(c,W,N,4.6))};--deep:${deep}}[data-theme=light]{--hot:${deep};--acc:${hex(until(c,K,W,5))}}`}
