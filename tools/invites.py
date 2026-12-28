"""Draws the small pictures of every invitation design and writes their names for the pages.  python3 tools/invites.py"""
import http.server,threading,json,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PG='<!doctype html><meta charset=utf-8><link rel=stylesheet href="/s/fonts.css"><body>'+''.join(f'<script src="/s/{f}"></script>' for f in ['tr.js','engine.js','draw.js','designs.js','core.js','studio.js'])
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        if s.path=='/h.html':
            s.send_response(200);s.send_header('content-type','text/html; charset=utf-8');s.end_headers();s.wfile.write(PG.encode());return
        super().do_GET()
    def translate_path(s,p):
        p=p.split('?')[0];return R+'/src/invite/'+p[3:] if p.startswith('/s/') else R+'/public'+p
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=S.serve_forever,daemon=True).start()
with sync_playwright() as p:
    g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']).new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto(f'http://127.0.0.1:{S.server_port}/h.html')
    keys=g.evaluate('KEYS');names={k:g.evaluate('k=>[nameOf(k,0),nameOf(k,1),groupsOf(k)]',k) for k in keys};os.makedirs(R+'/public/img/invite',exist_ok=True)
    for k in keys:
        for en in (0,1):
            u=g.evaluate('''async([k,en])=>{const d=fresh(!!en);const gr=groupsOf(k)[0];if(gr)setType(d,['wedding','birthday','eid','event'][gr]);if(k=='mehedi')setType(d,'mehendi');if(k=='dolna')setType(d,'holud');d.tpl=k;d.tune='santoor';await fontsFor(k);const c=document.createElement('canvas');c.width=900;c.height=1600;const x=c.getContext('2d');x.scale(900/1080,900/1080);const g=new G2(x,900/1080);if(k=='cartoon')frame(g,2.4,d);else frame(g,{dorja:7.6,kham:7.4,moyur:7.6,jamdani:7.6,nodi:7.4,rickshaw:7.4,mondop:7.4,mehedi:7.6,chand:3.4,fita:7.6,jonmodin:7.4,chobi:6.6}[k]||7,d);return c.toDataURL('image/png')}''',[k,en])
            Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((450,800),Image.LANCZOS).save(f"{R}/public/img/invite/{k}{'-en' if en else ''}.webp",quality=80,method=6)
    open(R+'/lib/ivlist.js','w').write('// Written by tools/invites.py: key, Bangla name, English name, groups (0 wedding, 1 children, 2 Eid, 3 events)\nexport const IVS='+json.dumps([[k,*names[k]] for k in keys],ensure_ascii=False)+';\n')
print(len(keys),'designs')
