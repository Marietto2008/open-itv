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
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']);ER=[];PP=[]
    for w,nm in((390,'Marietto'),(320,'ziomario'),(360,'Casao')):
        c=br.new_context(viewport=dict(width=w,height=760));c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.on('console',lambda m:ER.append(m.text) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
        p.add_init_script("""window.VOL=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t){const d=this.buffer.getChannelData(0);let e=0;for(const x of d)e+=x*x;VOL.push(Math.sqrt(e/d.length));return o.call(this,t)}""")
        p.goto(O+'?cercadopo=9999');p.fill('#mioNome',nm);p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');PP.append(p)
    a,b,k=PP;amici(a,b,k);a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (2)')");b.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (2)')")

    a.screenshot(path=FO+'s0.png');a.click('#telefona');print(a.inner_text('#scegliTesto'),'|',a.inner_text('#chiChiamo').replace('\n',' '));a.screenshot(path=FO+'s1.png');b.click('#telefona');b.screenshot(path=FO+'s2.png');b.click('#x5');print('chiuso con X',not b.is_visible('#scegli'))
    a.click('[aria-label="Videochiama Casao"]');k.wait_for_selector('#callSi:visible');print('squilla a Casao, non a ziomario:',not b.is_visible('#call'));k.click('#callSi');a.wait_for_selector('#callMuto:visible',timeout=30000);a.wait_for_selector('#callLui:visible',timeout=15000);print('A parla con',a.inner_text('#callNome'));a.click('#callFine');finita(k);k.click('#callEsci');a.wait_for_timeout(2500)
    a.click('#telefona');a.click('[aria-label="Chiama ziomario"]');b.wait_for_selector('#callSi:visible');print('ora squilla a ziomario, non a Casao:',not k.is_visible('#call'));b.click('#callNo');a.wait_for_selector('#callEsci:visible');a.click('#callEsci')
    k.goto('about:blank');a.click('#telefona');a.wait_for_function("document.querySelector('.scelta.via')",timeout=200000);print('Casao esce:',a.inner_text('#chiChiamo').replace('\n',' '));a.go_back();a.wait_for_timeout(300);print('Indietro chiude',not a.is_visible('#scegli'))
    # un telefono rimasto vecchio chiede la prova
    a.click('#apriDiario');print(a.inner_text('#versione'),'| tasto prova visibile',a.is_visible('#labApri'));a.click('#x');b.goto(O+'?cercadopo=9999&labsec=3');b.wait_for_selector('#stato[data-su="1"]');b.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')");b.click('#apriDiario');b.click('#labApri');b.click('#labChi button');a.wait_for_selector('text=versione vecchia',timeout=15000);a.screenshot(path=FO+'s3.png');print('A avvisa:',a.inner_text('.avviso').replace('\n',' '),'| nessuna prova:',not a.is_visible('#lab'));b.wait_for_timeout(1500);print('B:',b.inner_text('#labTesto')[:90]);print('errori',ER);br.close()
