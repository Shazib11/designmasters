"""Makes the app icons and the Facebook share pictures. Needs playwright + Chrome."""
import base64,pathlib,sys
from playwright.sync_api import sync_playwright as P
R=pathlib.Path(__file__).parent.parent;b=lambda p:base64.b64encode((R/'public'/p).read_bytes()).decode()
logo='data:image/svg+xml;base64,'+b('img/logo.svg');mark=logo;ph=lambda n:'data:image/jpeg;base64,'+b(f'img/{n}.jpg')
face=lambda f,n:f"@font-face{{font-family:{f};src:url(data:font/woff2;base64,{b('fonts/'+n+'.woff2')})}}"
F='<style>*{margin:0;box-sizing:border-box}'+face('B','sora-latin-600-normal')+face('T','anek-bangla-bengali-700-normal')+'</style>'
hero='data:image/webp;base64,'+b('img/top.webp')
def og(t):return F+f'<body style="width:1200px;height:630px;background:#0f0b0c url({hero}) 100% 50%/cover;color:#fff;padding:60px 64px;display:flex;flex-direction:column;justify-content:space-between"><img src="{logo}" style="width:190px;background:#e81c23;padding:18px 22px;border-radius:14px"><h1 style="font:600 60px/1.2 B,T;letter-spacing:-.02em;max-width:560px">{t}</h1>'
def icon(s,w,bg):return F+f'<body style="width:{s}px;height:{s}px;background:{bg};display:grid;place-items:center"><img src="{mark}" style="width:{w}%">'
with P() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def shot(h,o,w,ht,**k):
        g=br.new_page(viewport={'width':w,'height':ht});g.set_content(h);g.wait_for_timeout(400);o=R/o;o.parent.mkdir(parents=True,exist_ok=True);g.screenshot(path=str(o),**k);g.close()
    shot(og('Images, video and ads that sell.'),'public/img/og-en.jpg',1200,630,type='jpeg',quality=88)
    shot(og('ছবি, ভিডিও আর বিজ্ঞাপন, যা বিক্রি বাড়ায়'),'public/img/og-bn.jpg',1200,630,type='jpeg',quality=88)
    shot(icon(512,74,'#e81c23'),'public/img/icon.png',512,512)
    shot(icon(512,74,'#e81c23'),'public/img/admin-icon.png',512,512)
    A='android/app/src/main/res/'
    for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():shot(icon(s,78,'#e81c23'),A+f'mipmap-{d}/ic_launcher.png',s,s)
    shot(icon(432,46,'transparent'),A+'drawable-nodpi/ic_fg.png',432,432,omit_background=True)
    shot(F+f'<body style="width:624px;height:440px;background:transparent"><img src="{logo}" style="width:624px">',A+'drawable-nodpi/logo.png',624,440,omit_background=True)
    shot(icon(512,74,'#e81c23'),'android/store/icon-512.png',512,512)
    # for the Facebook page and anywhere else a picture is asked for
    shot(icon(1000,58,'#e81c23'),'brand/profile-picture.png',1000,1000)
    shot(F+f'<body style="width:1640px;height:624px;background:#e81c23;display:grid;place-items:center"><img src="{logo}" style="width:560px">','brand/facebook-cover.png',1640,624)
    for n,c in (('logo','#e81c23'),('logo-red','#ffffff')):
        l='data:image/svg+xml;base64,'+b(f'img/{n}.svg');shot(F+f'<body style="width:2080px;height:1466px;background:transparent"><img src="{l}" style="width:2080px">',f'brand/{"logo-for-dark-backgrounds" if n=="logo" else "logo-for-light-backgrounds"}.png',2080,1466,omit_background=True)
