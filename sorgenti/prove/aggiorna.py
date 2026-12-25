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

RIT=.2
vis=lambda p:[x for x in p.locator('#callTasti button:visible').all_text_contents()]
T=lambda p:p.inner_text('#callTesto') if p.is_visible('#callTesto') else ''
def finita(p,t=20000):p.wait_for_function("!document.querySelector('#callEsci').hidden||document.querySelector('#call').hidden",timeout=t)
def esci(*l):
    for p in l:
        p.wait_for_timeout(300)
        if p.is_visible('#callEsci'):p.click('#callEsci')
        p.wait_for_function("document.querySelector('#call').hidden")
reg=lambda p:[x[1] for x in json.loads(p.evaluate("localStorage.oicq15_reg")) if 'chiamata' in x[1]]
# colore medio della tela: il dispositivo finto e' verde con un cerchio, se e' nera o vuota si vede
MEDIA="(()=>{const c=document.querySelector('#callLui'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)s[k]+=d[i+k];return[c.width,c.height,...s.map(x=>Math.round(x*4/d.length))]})()"
V={};g0=F.do_GET
def g(self):
    pa=self.path.split('?')[0];b=None
    if pa.endswith('versione.txt') and V.get('v'):b=V['v'].encode();t='text/plain'
    elif pa in('/','/index.html') and V.get('pagina'):b=open('/home/claude/p13/OpenICQ_rete/index.html').read().replace('"'+VERA+'"','"'+V['pagina']+'"').encode();t='text/html; charset=utf-8'
    if b is None:return g0(self)
    self.send_response(200);self.send_header('Content-Type',t);self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
VERA=open('/home/claude/p13/OpenICQ_rete/versione.txt').read().strip();F.do_GET=g
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']);ER=[];PP=[]
    for w,nm in((390,'Marietto'),(320,'ziomario')):
        c=br.new_context(viewport=dict(width=w,height=760));c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.on('console',lambda m:ER.append(m.text) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
        p.add_init_script("""window.VOL=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t){const d=this.buffer.getChannelData(0);let e=0;for(const x of d)e+=x*x;VOL.push(Math.sqrt(e/d.length));return o.call(this,t)}""")
        p.goto(O+'?cercadopo=9999&ogni=1&labsec=3');p.fill('#mioNome',nm);p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');PP.append(p)
    a,b=PP;amici(a,b);a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')");b.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')")

    def segna(*l):
        for p in l:p.evaluate("window.VECCHIA=1;0")
    def ferma(p):
        try:return p.evaluate("window.VECCHIA===1")
        except Exception:return False
    FI="document.querySelector('#labTesto').textContent.startsWith('Prova finita')"
    # prova finita con i risultati a schermo, poi chiusa. L'altro ha una bozza.
    segna(a,b);b.click('.riga');b.fill('#testo','bozza a meta')
    b.evaluate("document.querySelector('#indietro').click()")
    a.click('#apriDiario');a.click('#labApri');a.click('#labChi button');b.wait_for_selector('#labSi');b.click('#labSi');a.wait_for_function(FI,timeout=60000)
    V.update(v='099');T0=time.time()
    for p in(a,b):p.evaluate("(()=>{const d=Date.now;Date.now=()=>d()+115000;})()")
    a.wait_for_timeout(5000);print('sito che dà ancora la pagina vecchia: nessuno ricarica',ferma(a),ferma(b))
    V.update(pagina='099')
    for p in(a,b):p.evaluate("(()=>{const d=Date.now;Date.now=()=>d()+115000;})()")
    a.wait_for_timeout(5000);print('risultati a schermo: resta',ferma(a),ferma(b));a.click('#labX');b.click('#labX')
    a.wait_for_timeout(21000);print('risultati chiusi: aggiornati da soli',not ferma(a),not ferma(b))
    for p in(a,b):p.wait_for_selector('#stato[data-su="1"]')
    b.click('.riga');print('bozza ancora li:',b.input_value('#testo'));V.update(v='100',pagina='100')
    # chiamata in corso
    for p in(a,b):p.goto(O+'?cercadopo=9999&ogni=1');p.wait_for_selector('#stato[data-su="1"]')
    V.update(v=None,pagina=None)
    for p in(a,b):p.goto('about:blank')
    F.arch[:]=[e for e in F.arch if e['kind']!=24243]
    for p in(a,b):p.goto(O+'?cercadopo=9999&ogni=1');p.wait_for_selector('#stato[data-su="1"]')
    a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')");segna(a,b);a.click('.riga');a.click('#chiamaVoce');b.wait_for_selector('#callSi:visible');b.click('#callSi');a.wait_for_selector('#callMuto:visible',timeout=30000)
    V.update(v='101',pagina='101')
    for p in(a,b):p.evaluate("(()=>{const d=Date.now;Date.now=()=>d()+115000;})()")
    a.wait_for_timeout(18000);print('in chiamata: resta',ferma(a),ferma(b),a.is_visible('#callMuto'));a.click('#callFine');a.wait_for_timeout(24000);print('finita la chiamata: aggiornati',not ferma(a),not ferma(b));a.wait_for_timeout(4000);segna(a);a.wait_for_timeout(4000);print('nessun ciclo',ferma(a));print('errori',ER);br.close()
