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
    for w,nm in((390,'Marietto'),(320,'ziomario'),(360,'Terzo')):
        c=br.new_context(viewport=dict(width=w,height=760));c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.on('console',lambda m:ER.append(m.text) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
        p.add_init_script("""window.VOL=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t){const d=this.buffer.getChannelData(0);let e=0;for(const x of d)e+=x*x;VOL.push(Math.sqrt(e/d.length));return o.call(this,t)}""")
        p.goto(O+'?cercadopo=9999');p.fill('#mioNome',nm);p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');PP.append(p)
    a,b,r=PP
    def apri(p):p.click('#aggiungi');p.click('#apriVicini')
    def cerca(p,t,scegli=None):
        p.fill('#citta',t)
        if scegli:p.click(f'#cittaElenco button:has-text("{scegli}")')
        else:p.click('#cittaVai')
    L=lambda p:p.inner_text('#viciniGente').replace('\n',' ');X=lambda p:p.inner_text('#viciniTesto').replace('\n',' ') if p.is_visible('#viciniTesto') else ''
    ha=lambda p,n,t=20000:p.wait_for_function("n=>document.querySelector('#viciniGente').textContent.includes(n)",arg=n,timeout=t)
    via=lambda p,n,t=5000:p.wait_for_function("n=>!document.querySelector('#viciniGente').textContent.includes(n)",arg=n,timeout=t)
    apri(a);print('prima volta:',X(a)[:60],'| campo visibile',a.is_visible('#citta'));a.screenshot(path=FO+'v0.png');a.click('#viciniAdulto')
    a.fill('#citta','anco');print('suggerimenti "anco":',a.locator('#cittaElenco button').all_text_contents());a.screenshot(path=FO+'v1.png')
    for t in('Castro','castro (le)','xyzzy','forli','SAN BENEDETTO DEL TRONTO',"l'aquila",'reggio emilia','Reggio Calabria','bolzano'):
        a.fill('#citta',t);a.click('#cittaVai');print('  ',t,'->',X(a)[:75],a.locator('#cittaElenco button').all_text_contents()[:4]);a.wait_for_timeout(100)
    a.click('#viciniSi');print('la mia:',a.inner_text('#cittaEtichetta'),a.inner_text('#cittaVai'));a.screenshot(path=FO+'v2.png');cerca(a,'falconara marittima');print(a.inner_text('#viciniMioTesto'));a.click('#x6');print('avviso in prima pagina',a.is_visible('#visibile'))
    apri(b);b.click('#viciniAdulto');cerca(b,'ancona');print(X(b));ha(b,'Marietto');print('B cerca Ancona:',X(b),'|',L(b),'|',b.inner_text('#viciniMioTesto'));b.screenshot(path=FO+'v3.png')
    cerca(b,'Falconara','Falconara Marittima');ha(b,'Marietto',30000);print('B cerca Falconara:',X(b));cerca(b,'Pescara');b.wait_for_timeout(4000);print('B cerca Pescara:',L(b) or 'nessuno');b.wait_for_timeout(9500);print(X(b)[:60])
    n=len(F.arch);b.click('#x6');a.wait_for_timeout(8000);print('nessuno cerca: domande e risposte in 8 s',sum(e['kind']==24243 and len(e['tags'])==9 for e in F.arch[n:]))
    apri(b);print('ricorda la citta:',b.input_value('#citta'));cerca(b,'Ancona');b.wait_for_selector('[aria-label="Aggiungi Marietto"]',timeout=30000);b.click('[aria-label="Aggiungi Marietto"]');a.wait_for_selector('.avviso button:has-text("Accetta")',timeout=20000);a.click('.avviso button:has-text("Accetta")');ha(b,'fra i tuoi contatti');print('amici dalla ricerca')
    a.wait_for_timeout(1500);a.click('#visibileNo');via(b,'Marietto');print('A smette: sparisce subito; avviso',a.is_visible('#visibile'))
    apri(a);a.click('#viciniSi');cerca(a,'Ancona');b.click('#x6');apri(b);cerca(b,'ancona');ha(b,'Marietto',30000);print('di nuovo:',X(b));a.click('#x6');a.click('#umore');a.click('#menu button:has-text("Invisibile")');via(b,'Marietto');print('invisibile: sparisce')
    r.evaluate("(()=>{const i=JSON.parse(localStorage.oicq15_io);i.num='111-222-333';localStorage.oicq15_io=JSON.stringify(i)})()");r.reload();r.wait_for_selector('#stato[data-su="1"]');apri(r);r.click('#viciniAdulto');r.click('#viciniSi');cerca(r,'Jesi');b.click('#x6');apri(b);cerca(b,'ancona');b.wait_for_selector('[aria-label="Aggiungi Terzo"]',timeout=60000);b.click('[aria-label="Aggiungi Terzo"]');b.wait_for_function("document.querySelector('#viciniGente').textContent.includes('non è il suo')",timeout=15000);print('numero falso:',L(b));b.click('[aria-label="Nascondi Terzo"]');b.click('#x6');apri(b);cerca(b,'ancona');b.wait_for_timeout(18000);print('nascosto non torna:',L(b) or 'nessuno')
    tx=json.dumps(F.arch);print('in chiaro sul relay:',[x for x in('ziomario','Marietto','Ancona','042002') if x in tx]);print('errori',ER);br.close()
