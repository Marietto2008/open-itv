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
    pa=self.path.split('?')[0];b=None;(pa in('/archivio',) or V.setdefault('viste',[]).append(self.path))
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
        p.goto(O+'?cercadopo=9999');p.fill('#mioNome',nm);p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');PP.append(p)
    a,b=PP;amici(a,b);a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')");b.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')")

    TX=lambda p:p.inner_text('#aggiornaTesto')
    def dice(p,t,ms=8000):p.wait_for_function("t=>document.querySelector('#aggiornaTesto').textContent.includes(t)",arg=t,timeout=ms)
    print('scritta:',TX(a));a.screenshot(path=FO+'g0.png');b.screenshot(path=FO+'g1.png');V['viste']=[];V.update(v='999',pagina=None)
    a.wait_for_timeout(135000);print('richieste al sito in 135 s, con una versione nuova pronta:',V['viste'])
    a.click('#aggiorna');dice(a,'sta arrivando');print('sito che dà ancora la vecchia:',TX(a))
    V.update(v=None);a.click('#aggiorna');dice(a,'Hai già');print(TX(a));a.wait_for_timeout(6500);print('poi torna:',TX(a))
    a.click('.riga');a.click('#chiamaVoce');b.wait_for_selector('#callSi:visible');b.click('#callSi');a.wait_for_selector('#callMuto:visible',timeout=30000);V.update(v='999',pagina='999');a.evaluate("document.querySelector('#aggiorna').click()");a.wait_for_timeout(1000);print('in chiamata:',a.evaluate("document.querySelector('#aggiornaTesto').textContent"),a.is_visible('#callMuto'));a.click('#callFine');a.wait_for_timeout(2500)
    if b.is_visible('#callEsci'):b.click('#callEsci')
    a.click('#indietro');b.click('#aggiorna');b.wait_for_url('**/*',timeout=5000);b.wait_for_function("document.querySelector('#versione').textContent.includes('999')",timeout=15000);b.wait_for_selector('#stato[data-su="1"]');print('B preme: ora ha la',b.evaluate("document.querySelector('#versione').textContent"))
    # il sito risponde ancora con la versione di A (o una piu' vecchia): l'avviso non deve riaccendersi al battito di B
    a.evaluate('delete localStorage.oicq15_taci');dice(a,'versione nuova',80000)
    for vv in(VERA,'052'):
        V.update(v=vv,pagina=None);a.click('#aggiorna');dice(a,'dà ancora la '+vv);print('sito indietro:',TX(a));a.wait_for_timeout(75000);print('  dopo 75 s di battiti:',TX(a),'| giallo',a.evaluate("document.querySelector('#aggiornaBox').classList.contains('nuova')"),'| versione',a.evaluate("document.querySelector('#versione').textContent"))
    V.update(v='999',pagina='999');a.evaluate("(()=>{const z=JSON.parse(localStorage.oicq15_taci);z.fino=0;localStorage.oicq15_taci=JSON.stringify(z)})()");a.wait_for_timeout(1000)
    V['viste']=[];dice(a,'versione nuova',80000);print('A lo sa da B, senza chiedere al sito:',TX(a),V['viste']);a.screenshot(path=FO+'g2.png');a.click('#aggiorna');a.wait_for_function("document.querySelector('#versione').textContent.includes('999')",timeout=15000);a.wait_for_timeout(1500);print('A aggiornato, scritta:',TX(a));print('errori',ER);br.close()
