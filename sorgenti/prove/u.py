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

C=('./','./index.html');V=('./','./');N=('/open-itv/index.html','./index.html')
def app(c,p):return c.new_cdp_session(p).send('Page.getAppId').get('appId')
def inst(c,p,u):
    b=c.new_cdp_session(p);
    try:b.send('PWA.install',dict(manifestId=app(c,p),installUrlOrBundleUrl=u));return 'ok'
    except Exception as e:return 'ERR '+str(e)[:200]
def lancia(c,p,aid):
    n=len(c.pages)
    try:c.new_cdp_session(p).send('PWA.launch',dict(manifestId=aid))
    except Exception as e:return 'non esiste ('+str(e)[-90:]+')'
    p.wait_for_timeout(1500);return [x.url for x in c.pages[n:]]
def nuovo(pw):c=pw.chromium.launch_persistent_context(tempfile.mkdtemp(),executable_path='/opt/pw-browsers/chromium',headless=False,args=['--no-sandbox','--headless=new','--disable-manifest-update-throttle']);return c,c.pages[0]
with sync_playwright() as pw:
    for nome,ora in(('id in comune',C),('id proprio',N)):
        c,p=nuovo(pw);M['openicq']=V;M['open-itv']=ora;p.goto(U+'openicq/');p.wait_for_timeout(800);old=app(c,p);a=inst(c,p,U+'openicq/');p.wait_for_timeout(1000);prima=lancia(c,p,old)
        q=c.new_page();q.goto(U+'open-itv/index.html');q.wait_for_timeout(800);b=inst(c,q,U+'open-itv/index.html');q.wait_for_timeout(1500);print('openicq poi open-itv,',nome,'|',a,b,'| vecchia icona prima',prima,'dopo',lancia(c,q,old));c.close()
    for nome,ora in(('id in comune',C),('id proprio',N)):
        c,p=nuovo(pw);M['open-itv']=V;p.goto(U+'open-itv/');p.wait_for_timeout(800);old=app(c,p);a=inst(c,p,U+'open-itv/');p.wait_for_timeout(1000);M['open-itv']=ora
        for k in range(3):
            q=c.new_page();q.goto(U+'open-itv/index.html');q.wait_for_timeout(3000);q.close();p.goto('about:blank');p.wait_for_timeout(2500)
        print('open-itv gia installata, manifest nuovo,',nome,'|',a,'| ora l icona apre',lancia(c,p,old));c.close()
