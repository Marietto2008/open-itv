import json,threading,tempfile,sys
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
ICO=open('/home/claude/open-itv/icone/192.png','rb').read();ICO5=open('/home/claude/open-itv/icone/512.png','rb').read()
M={}
def man(id,start):return json.dumps(dict(id=id,name='Io Ti Vedo',short_name='ITV',start_url=start,scope='./',display='standalone',icons=[dict(src='/i192.png',sizes='192x192',type='image/png'),dict(src='/i512.png',sizes='512x512',type='image/png')])).encode()
class S(BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        q=s.path.split('?')[0];t='text/html'
        if q=='/i192.png':b,t=ICO,'image/png'
        elif q=='/i512.png':b,t=ICO5,'image/png'
        elif q.endswith('.webmanifest'):b,t=man(*M[q.split('/')[1]]),'application/manifest+json'
        else:b=b"<!doctype html><title>x</title><link rel=manifest href=m.webmanifest><script>window.P=0;addEventListener('beforeinstallprompt',e=>{P=1})</script><button>ciao</button>"
        s.send_response(200);s.send_header('Content-Type',t);s.send_header('Cache-Control','no-store');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
threading.Thread(target=ThreadingHTTPServer(('127.0.0.1',8095),S).serve_forever,daemon=True).start();U='http://localhost:8095/'
from playwright.sync_api import sync_playwright
def prova(pw,nome,inst,m_inst,m_ora):
    c=pw.chromium.launch_persistent_context(tempfile.mkdtemp(),executable_path='/opt/pw-browsers/chromium',headless=False,args=['--no-sandbox','--headless=new']);p=c.pages[0];r=''
    if inst:
        M[inst]=m_inst;p.goto(U+inst+'/');p.wait_for_timeout(1200);b=c.browser.new_browser_cdp_session() if c.browser else c.new_cdp_session(p)
        aid=c.new_cdp_session(p).send('Page.getAppId').get('appId')
        try:b.send('PWA.install',dict(manifestId=aid,installUrlOrBundleUrl=U+inst+'/'));r='installata '+aid
        except Exception as e:r='INSTALL FALLITA '+str(e)[:160]
        p.wait_for_timeout(1500)
    M['open-itv']=m_ora;q=c.new_page();q.goto(U+'open-itv/index.html');q.click('button');q.wait_for_timeout(3500);print(nome,'|',r,'| propone Installa:',q.evaluate('P')==1);c.close()
V=('./','./');N=('/open-itv/index.html','./index.html')
with sync_playwright() as pw:
    prova(pw,'telefono pulito',None,None,N)
    prova(pw,'vecchia openicq, app nuova con id proprio (034)','openicq',V,N)
    prova(pw,'vecchia openicq, app nuova con id in comune (fino alla 033)','openicq',V,V)
    prova(pw,'open-itv gia installata prima della 034','open-itv',V,N)
