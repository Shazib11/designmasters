// Offer codes. Used by the pages, the order form and the server, so all three agree.
export const deals=(s,d)=>(s.coupons||[]).filter(c=>c.on!==false&&c.pct>0&&(!c.ends||c.ends>=d));
export const deal=(s,code,d)=>deals(s,d).find(c=>c.code==String(code||'').trim().toUpperCase())||null;
