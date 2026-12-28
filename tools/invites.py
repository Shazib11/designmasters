"""Draws the small pictures of every invitation design and writes their names for the pages.  python3 tools/invites.py"""
import http.server,threading,json,base64,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def lib(n):
    import re
    return re.sub(r'^export ','',re.sub(r'^import .*$','',open(f'{R}/lib/{n}.js').read(),flags=re.M),flags=re.M)
PG='<!doctype html><meta charset=utf-8><link rel=stylesheet href="/s/fonts.css"><body><script>const {STORY,GROUPS,EVENTS,BLESS,LOOKS}=(()=>{'+lib('stories')+';return {STORY,GROUPS,EVENTS,BLESS,LOOKS}})();</script>'+''.join(f'<script src="/s/{f}"></script>' for f in ['tr.js','engine.js','draw.js','designs.js','stories.js','core.js','studio.js'])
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
            u=g.evaluate('''async([k,en])=>{const d=fresh(!!en);const gr=groupsOf(k)[0];if(gr)setType(d,['wedding','birthday','eid','event'][gr]);if(k=='mehedi')setType(d,'mehendi');if(k=='dolna')setType(d,'holud');const S=STORY[k];if(S){if(S.type)setType(d,S.type);for(const q of ['head','a','b','fa','fb','host','msg'])if(S[q])d[q]=S[q][en]};d.tpl=k;d.tune='santoor';await fontsFor(k);const c=document.createElement('canvas');c.width=900;c.height=1600;const x=c.getContext('2d');x.scale(900/1080,900/1080);const g=new G2(x,900/1080);if(k=='cartoon')frame(g,2.4,d);else frame(g,{dorja:7.6,kham:7.4,moyur:7.6,jamdani:7.6,nodi:7.4,rickshaw:7.4,mondop:7.4,mehedi:7.6,chand:3.4,fita:7.6,jonmodin:7.4,chobi:6.6}[k]||(S?5.6:7),d);return c.toDataURL('image/png')}''',[k,en])
            Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((450,800),Image.LANCZOS).save(f"{R}/public/img/invite/{k}{'-en' if en else ''}.webp",quality=80,method=6)
    open(R+'/lib/ivlist.js','w').write('// Written by tools/invites.py: key, Bangla name, English name, groups (0 wedding, 1 children, 2 Eid, 3 events)\nexport const IVS='+json.dumps([[k,*names[k]] for k in keys],ensure_ascii=False)+';\n')
    # colours of the page a guest opens, for the designs that are drawn by code
    pal=g.evaluate('''()=>{const hx=h=>{h=String(h).replace('#','');if(h.length==3)h=[...h].map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},H=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),L=c=>{const q=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*q[0]+.7152*q[1]+.0722*q[2]},cr=(a,b)=>{const p=L(a),q=L(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)},W=[255,250,240],B=[30,18,16],o={};for(const k of KEYS){if(STORY[k])continue;o[k]=swatches(k).map(([a,b])=>{a=hx(a);b=hx(b);const dark=L(a)<.3;let bg=dark?mx(a,[0,0,0],.25):mx(a,W,.6);while(dark&&L(bg)>.06)bg=mx(bg,[0,0,0],.15);const b2=dark?mx(bg,W,.13):mx(bg,a,.8),ink=dark?W:mx(B,a,.12);let ac=b;for(let i=0;i<30&&cr(ac,b2)<4.6;i++)ac=mx(ac,dark?W:B,.1);return [H(bg),H(b2),H(ink),H(mx(ink,bg,.22)),H(ac),L(ac)>.3?'#20120f':'#fffaf2']})}return o}''')
    open(R+'/lib/ivpal.js','w').write('// Written by tools/invites.py\nexport const IVPAL='+json.dumps(pal)+';\n')
    if '--music' in __import__('sys').argv:
        import struct,subprocess;os.makedirs(R+'/public/music',exist_ok=True)
        for k in ['santoor','piano','bashi','anondo','sur']:
            b=g.evaluate('''k=>{dur=()=>52;const d=fresh(false);d.tune=k;const f=tuneOf(d,44100),q=new Int16Array(f.length);f.forEach((v,i)=>q[i]=v*30000);let s='';const u=new Uint8Array(q.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}''',k)
            subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','44100','-ac','1','-i','-','-b:a','64k',f'{R}/public/music/{k}.mp3'],input=base64.b64decode(b),check=True)
print(len(keys),'designs')
