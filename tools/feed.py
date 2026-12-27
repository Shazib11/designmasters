"""content/guides/*.txt + tips.txt -> content/feed.json, the starting guides, tips and work photos."""
import json,re,pathlib
C=pathlib.Path(__file__).parent.parent/'content';G=[]
for f in sorted((C/'guides').glob('*.txt')):
    for b in re.split(r'^@@ ',f.read_text(),flags=re.M)[1:]:
        h,r=b.split('\n',1);slug,date,svc,img=[x.strip() for x in h.split('|')]
        en,bn=re.split(r'^BN ',r,flags=re.M);en=en[3:]
        def part(t):a,d,body=t.split('\n',2);return dict(title=a.strip(),desc=d.strip(),body=body.strip())
        G.append(dict(slug=slug,date=date,service=svc,img=f'/img/{img}.webp' if img else '',en=part(en),bn=part(bn)))
T=[dict(zip(('en','bn'),l.split('|'))) for l in (C/'tips.txt').read_text().strip().split('\n')]
W=[dict(id=i,service=s,before=f'/img/{b}.webp' if b else '',after=f'/img/{a}.webp',en=e,bn=n) for i,s,b,a,e,n in [
 ('bottle','model','bottle-before','bottle-after','Supplement bottle, AI model','সাপ্লিমেন্ট বোতল, AI মডেল'),('coat','model','coat-before','coat-after','Trench coat, AI model','ট্রেঞ্চ কোট, AI মডেল'),('knit','model','knit-before','knit-after','Blue knit, same model','নীল নিট, একই মডেল'),
 ('mask','product','','mask','Hair mask scene for Niboi','নিবই শপের হেয়ার মাস্ক'),('shampoo','product','','shampoo','Shampoo scene for Niboi','নিবই শপের শ্যাম্পু'),('serum','product','','serum','Hair serum scene for Niboi','নিবই শপের হেয়ার সিরাম')]]
json.dump(dict(v=1,updated='2026-12-27T07:00:00Z',guides=G,tips=T,works=W),open(C/'feed.json','w'),ensure_ascii=False,indent=1);print(len(G),len(T),len(W))
