"""Makes the app icons and the Facebook share pictures. Needs playwright + Chrome."""
import base64,pathlib,sys
from playwright.sync_api import sync_playwright as P
R=pathlib.Path(__file__).parent.parent;b=lambda p:base64.b64encode((R/'public'/p).read_bytes()).decode()
logo='data:image/svg+xml;base64,'+b('img/logo.svg');mark='data:image/svg+xml;base64,'+b('img/mark.svg');ph=lambda n:'data:image/jpeg;base64,'+b(f'img/{n}.jpg')
face=lambda f,n:f"@font-face{{font-family:{f};src:url(data:font/woff2;base64,{b('fonts/'+n+'.woff2')})}}"
F='<style>*{margin:0;box-sizing:border-box}'+face('B','bodoni-moda-latin-500-normal')+face('T','tiro-bangla-bengali-400-normal')+'</style>'
def og(t):return F+f'<body style="width:1200px;height:630px;background:#0f4a35;color:#fff;display:flex"><div style="flex:1;padding:58px 40px 58px 64px;display:flex;flex-direction:column;justify-content:space-between"><img src="{logo}" style="width:230px"><h1 style="font:500 72px/1.12 B,T">{t}</h1></div><div style="width:300px;background:#fff url({ph("bottle-before")}) 50% 50%/cover"></div><div style="width:330px;background:url({ph("bottle-after")}) 60% 20%/cover"></div>'
def icon(s,w,bg):return F+f'<body style="width:{s}px;height:{s}px;background:{bg};display:grid;place-items:center"><img src="{mark}" style="width:{w}%">'
with P() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def shot(h,o,w,ht,**k):
        g=br.new_page(viewport={'width':w,'height':ht});g.set_content(h);g.wait_for_timeout(400);o=R/o;o.parent.mkdir(parents=True,exist_ok=True);g.screenshot(path=str(o),**k);g.close()
    shot(og('Images, video and ads that sell.'),'public/img/og-en.jpg',1200,630,type='jpeg',quality=88)
    shot(og('ছবি, ভিডিও আর বিজ্ঞাপন, যা বিক্রি বাড়ায়'),'public/img/og-bn.jpg',1200,630,type='jpeg',quality=88)
    shot(icon(512,60,'#0f4a35'),'public/img/icon.png',512,512)
    shot(icon(512,60,'#07211a'),'public/img/admin-icon.png',512,512)
    A='android/app/src/main/res/'
    for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():shot(icon(s,64,'#0f4a35'),A+f'mipmap-{d}/ic_launcher.png',s,s)
    shot(icon(432,34,'transparent'),A+'drawable-nodpi/ic_fg.png',432,432,omit_background=True)
    shot(F+f'<body style="width:588px;height:200px;background:transparent"><img src="{logo}" style="width:588px">',A+'drawable-nodpi/logo.png',588,200,omit_background=True)
    shot(icon(512,60,'#0f4a35'),'android/store/icon-512.png',512,512)
    # for the Facebook page and anywhere else a picture is asked for
    shot(icon(1000,60,'#0f4a35'),'brand/profile-picture.png',1000,1000)
    shot(F+f'<body style="width:1640px;height:624px;background:#0f4a35;display:grid;place-items:center"><img src="{logo}" style="width:620px">','brand/facebook-cover.png',1640,624)
    for n,c in (('logo','#0f4a35'),('logo-dark','#ffffff')):
        l='data:image/svg+xml;base64,'+b(f'img/{n}.svg');shot(F+f'<body style="width:1764px;height:600px;background:transparent"><img src="{l}" style="width:1764px">',f'brand/{"logo-for-dark-backgrounds" if n=="logo" else "logo-for-light-backgrounds"}.png',1764,600,omit_background=True)
