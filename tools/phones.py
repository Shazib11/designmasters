"""Opens the live site like a phone in Safari's and Chrome's engines, new and old, and keeps pictures and errors."""
import sys,os,time
from playwright.sync_api import sync_playwright as P
SITE='https://designmasters.pages.dev';tag,eng,dev=sys.argv[1:4];os.makedirs('out',exist_ok=True);log=open(f'out/{tag}.txt','w')
def say(*a):print(*a,flush=True);print(*a,file=log,flush=True)
OVER="[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+3&&r.left<innerWidth}).slice(0,5).map(e=>e.tagName+'.'+e.className).join(' ')"
with P() as p:
    b=getattr(p,eng).launch();d={k:v for k,v in p.devices[dev].items() if k!='default_browser_type'}
    say(tag,b.version,d.get('viewport'));c=b.new_context(**d,locale='bn-BD')
    def page(u):
        g=c.new_page();g.set_default_timeout(20000);g.on('pageerror',lambda e:say('  JSERR',str(e)[:300]));g.on('console',lambda m:m.type=='error' and say('  CON',m.text[:200]));g.goto(SITE+u);g.wait_for_timeout(3500);return g
    def shot(g,n):
        try:g.screenshot(path=f'out/{tag}-{n}.jpg',type='jpeg',quality=60)
        except Exception as e:say('  shot',n,str(e)[:100])
    for n,u in [('01home','/bn'),('02bd','/bd'),('03gal','/bn/design-maker'),('04inv','/bn/invitation-maker'),('05work','/bn/work'),('06track','/bn/track')]:
        try:
            g=page(u);say(n,g.evaluate('[innerWidth,document.documentElement.scrollWidth]'),g.evaluate(OVER));shot(g,n)
            if n in('01home','04inv'):
                h=g.evaluate('document.documentElement.scrollHeight')
                for k in range(1,5):g.evaluate(f'scrollTo(0,{int(h*k/5)})');g.wait_for_timeout(700);shot(g,f'{n}-{k}')
            g.close()
        except Exception as e:say(n,'FAIL',str(e)[:300])
    try:
        g=page('/bn/design-maker#chini');shot(g,'10ed');g.set_input_files('#dzpic','public/img/bottle-before.jpg')
        t=time.time()
        while time.time()-t<150 and not g.evaluate("!!document.querySelector('.dzz:not([hidden])')"):g.wait_for_timeout(1000)
        say('cut',round(time.time()-t),g.evaluate("document.querySelector('.dzm')?document.querySelector('.dzm').innerText:''"));g.wait_for_timeout(1500);shot(g,'11cut')
        for k in 'atsd':
            g.evaluate(f"document.querySelector('.dztb [data-t={k}]').click()");g.wait_for_timeout(900);shot(g,'12'+k)
        g.evaluate("document.querySelector('.dztb [data-t=a]').click();document.querySelector('.dzgp .btn').click()");g.wait_for_timeout(2500);shot(g,'13ai');say('ai',g.evaluate("document.querySelector('.dzm').innerText"),g.evaluate("document.querySelectorAll('dialog[open]').length"))
        for t in 'pa':g.locator(f'.dztb [data-t={t}]').tap()
        g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");g.locator('.dztb [data-t=t]').tap();g.wait_for_timeout(400);x=g.locator('.dzf [data-g=t] input').nth(3);x.tap();x.fill('01712-345678');g.wait_for_timeout(700);shot(g,'14typed');say('layout',g.evaluate("['.dzk','.dzb','.dzw','.dztb'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),Math.round(r.width)]})"),g.evaluate('[innerHeight,scrollY]'))
        say('fonts<16',g.evaluate("[...document.querySelectorAll('input,select,textarea')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16&&!/file|hidden|checkbox|radio|range|color/.test(e.type)).length"))
    except Exception as e:say('editor FAIL',str(e)[:400])
    try:
        g=page('/bn/invitation-maker');x=g.evaluate("(()=>{const q=[...document.querySelectorAll('#iv button,#iv a,main button')];return q.slice(0,12).map(e=>e.className+'|'+e.innerText.slice(0,20))})()");say('inv',x)
        g=page('/bn/invitation-maker?d=nodi');g.wait_for_timeout(1500);shot(g,'20mk');g.evaluate('scrollTo(0,600)');g.wait_for_timeout(700);shot(g,'21mk')
    except Exception as e:say('maker FAIL',str(e)[:300])
    try:
        g=page('/bn');g.evaluate("(document.querySelector('.apb [href=\"#order\"]')||document.querySelector('[data-p]')||document.querySelector('[href=\"#order\"]')).click()");g.wait_for_timeout(1500);shot(g,'30order')
        g.close()
    except Exception as e:say('order FAIL',str(e)[:300])
    b.close()
