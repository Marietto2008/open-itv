import threading,time,itertools,collections
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse,parse_qs
RIT=0.15;C=threading.Condition();code=collections.defaultdict(list);tubi={};n=itertools.count()
class P(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def fuori(s,c,b=b''):
        s.send_response(c);s.send_header('Access-Control-Allow-Origin','*')
        if c!=204:s.send_header('Content-Length',str(len(b)))
        s.end_headers();s.wfile.write(b) if c!=204 else None
    def do_GET(s):
        u=urlparse(s.path);q={k:v[0] for k,v in parse_qs(u.query).items()}
        with C:
            if u.path=='/open':i=str(next(n));tubi[i]=dict(a=[],b=[]);code[q['on']].append(i);C.notify_all();return s.fuori(200,i.encode())
            if u.path=='/accept':
                if not code[q['on']]:C.wait_for(lambda:code[q['on']],8)
                return s.fuori(200,code[q['on']].pop(0).encode()) if code[q['on']] else s.fuori(202)
            l=tubi[q['s']][q['l']];f=time.time()+8
            while time.time()<f:
                if l and l[0][0]<=time.time():
                    if l[0][1] is None:return s.fuori(204)
                    b=b''
                    while l and l[0][1] is not None and l[0][0]<=time.time():b+=l.pop(0)[1]
                    return s.fuori(200,b)
                C.wait(max(.001,min(l[0][0]-time.time(),1)) if l else 1)
            s.fuori(202)
    def do_POST(s):
        u=urlparse(s.path);q={k:v[0] for k,v in parse_qs(u.query).items()};b=s.rfile.read(int(s.headers.get('Content-Length',0)))
        with C:tubi[q['s']]['b' if q['l']=='a' else 'a'].append((time.time()+RIT,b if u.path=='/w' else None));C.notify_all()
        s.fuori(200)
threading.Thread(target=ThreadingHTTPServer(('127.0.0.1',8097),P).serve_forever,daemon=True).start()
s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")].replace("'finto_tor19'","'finto_tor20'"))
def lab(p):p.click('#apriDiario');p.click('#labApri')
FINE="document.querySelector('#labTesto').textContent.startsWith('Prova finita')||document.querySelector('#labTesto').textContent.startsWith('Prova non')"
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[];PP=[]
    for w,nm in((390,'Marietto'),(320,'Casao')):
        c=br.new_context(viewport=dict(width=w,height=760));c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.goto(O+'?labsec=5');p.fill('#mioNome',nm);p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');PP.append(p)
    a,b=PP;amici(a,b);a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')")
    lab(a);print('A:',a.inner_text('#labTesto')[:70],'|',a.inner_text('#labChi'));a.click('#labChi button')
    b.wait_for_selector('#labSi');print('B:',b.inner_text('#labTesto').replace('\n',' '));b.screenshot(path=FO+'l1.png');b.click('#labSi')
    a.wait_for_function("document.querySelector('#labTesto').textContent.includes('Prova 1')",timeout=15000);print(a.inner_text('#labTesto').replace('\n',' '))
    for p in(a,b):p.wait_for_function(FINE,timeout=60000)
    a.wait_for_timeout(1500)
    for p in(a,b):print('---',p.inner_text('#labTesto'))
    a.screenshot(path=FO+'l2.png');d=a.evaluate("[...document.querySelectorAll('#labCopia')].map(x=>!x.hidden)");print('copia',d)
    # rifiuto, annullo, guasto
    b.click('#labX');a.click('#labChi button');b.wait_for_selector('#labNo');b.click('#labNo');a.wait_for_function(FINE);print('rifiuto:',a.inner_text('#labTesto'))
    b.click('#labX');a.click('#labChi button');b.wait_for_selector('#labSi');b.click('#labSi');a.wait_for_function("document.querySelector('#labTesto').textContent.includes('Prova 1')",timeout=15000);a.click('#labFerma');b.wait_for_function(FINE,timeout=30000);print('fermata: A',a.inner_text('#labTesto').split('\n')[0],'| B',b.inner_text('#labTesto').split('\n')[0])
    b.evaluate('window.NOPUB=1');b.click('#labX');a.click('#labChi button');b.wait_for_selector('#labSi');b.click('#labSi');b.wait_for_function(FINE,timeout=30000);print('guasto: B',b.inner_text('#labTesto').split('\n')[0]);a.wait_for_timeout(1500);print('        A',a.inner_text('#labTesto').split('\n')[0])
    b.evaluate('window.NOPUB=0');b.click('#labX');RIT=1.2;a.click('#labChi button');b.wait_for_selector('#labSi');b.click('#labSi');a.wait_for_timeout(9000);a.wait_for_function(FINE,timeout=60000);print('Tor lento (1,2 s a tratta):',a.inner_text('#labTesto').replace('\n',' '));a.click('#labX');a.wait_for_timeout(200);a.click('.riga');a.fill('#testo','la chat va ancora');a.click('#modulo button');a.wait_for_function("document.querySelector('#msg').textContent.includes('Consegnato')",timeout=15000);print('chat dopo le prove: Consegnato | errori',ER);br.close()
