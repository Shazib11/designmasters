"""Turns every 3D object into a small picture for the website and the app. Needs playwright, Chrome and opencv."""
import base64,pathlib,cv2,numpy as np
from playwright.sync_api import sync_playwright as P
H=pathlib.Path(__file__).parent;R=H.parent.parent;W=R/'public/img/3d';A=R/'android/app/src/main/res/drawable-nodpi';W.mkdir(exist_ok=True)
with P() as p:
    g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']).new_page();g.set_content('<p>');g.add_script_tag(path=str(H/'out.js'),type='module');g.wait_for_function('window.ids')
    def shot(i,w,h,s):
        x=cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate('([i,w,h])=>shoot(i,w,h)',[i,w*s,h*s]).split(',')[1]),np.uint8),-1);return cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA)
    q=[cv2.IMWRITE_WEBP_QUALITY,86]
    for i in g.evaluate('ids'):
        x=shot(i,300,300,3);cv2.imwrite(str(W/f'{i}.webp'),x,q);cv2.imwrite(str(A/f'sv_{i}.webp'),x,q)
    cv2.imwrite(str(R/'public/img/pen.webp'),shot('pen',660,900,2),q)
