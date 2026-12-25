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
    def cerca(p,t):
        if p.is_visible('#viciniAdulto'):p.click('#viciniAdulto')
        p.fill('#citta',t);p.click('#cittaForm button')
    L=lambda p:p.inner_text('#viciniGente').replace('\n',' ') if p.is_visible('#viciniGente') else '';X=lambda p:p.inner_text('#viciniTesto').replace('\n',' ')
    ha=lambda p,n,t=15000:p.wait_for_function("n=>document.querySelector('#viciniGente').textContent.includes(n)",arg=n,timeout=t)
    via=lambda p,n,t=6000:p.wait_for_function("n=>!document.querySelector('#viciniGente').textContent.includes(n)",arg=n,timeout=t)
    resti=lambda p,*l:[x for x in l if x.lower() in p.evaluate("""async()=>{let t=JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+location.href+JSON.stringify(history.state);for(const d of await indexedDB.databases()){const b=await new Promise(o=>{const q=indexedDB.open(d.name);q.onsuccess=()=>o(q.result)});for(const s of b.objectStoreNames)t+=JSON.stringify(await new Promise(o=>{const q=b.transaction(s).objectStore(s).getAll();q.onsuccess=()=>o(q.result)})).slice(0,3e6);b.close()}return t.toLowerCase()}""")]
    a.evaluate("localStorage.oicq15_vicino='{\"q\":\"042002\"}'");a.reload();a.wait_for_selector('#stato[data-su="1"]');print('resto della 048 cancellato',a.evaluate("localStorage.oicq15_vicino")is None)
    apri(a);print('prima volta: campo',a.is_visible('#citta'));a.click('#viciniAdulto');a.screenshot(path=FO+'v0.png');cerca(a,'  ...  ') ;print('vuota:',X(a));cerca(a,'São Paulo');a.wait_for_timeout(1500);print(X(a))
    apri(b);cerca(b,'sao  paulo');ha(b,'Marietto');ha(a,'ziomario');print('si trovano scrivendola diversa:',X(b),'|',L(b));b.screenshot(path=FO+'v1.png')
    apri(r);cerca(r,'東京');r.wait_for_timeout(3000);print('altra città, altro alfabeto:',X(r)[:30],'| vede',L(r) or 'nessuno');r.click('#viciniNo');cerca(r,'Санкт-Петербург');print(X(r)[:40]);r.click('#viciniNo');print('campo dopo Smetti:',repr(r.input_value('#citta')))
    print('citta salvata da qualche parte:',resti(a,'paulo'),resti(b,'paulo'))
    a.click('#x6');print('pagina principale:',a.inner_text('#visibile').replace('\n',' '));a.screenshot(path=FO+'v2.png')
    b.click('[aria-label="Aggiungi Marietto"]');a.wait_for_selector('.avviso button:has-text("Accetta")',timeout=20000);a.click('.avviso button:has-text("Accetta")');ha(b,'fra i tuoi contatti');print('amici dalla ricerca')
    a.wait_for_timeout(1200);a.click('#visibileNo');via(b,'Marietto');print('A smette: sparisce subito da B; striscia',a.is_visible('#visibile'),'| resti',resti(a,'paulo'))
    a.wait_for_timeout(1200);apri(a);cerca(a,'Sao Paulo');ha(b,'Marietto');a.click('#x6');a.wait_for_timeout(45000);print('A cerca con la pagina chiusa da 45 s, B lo vede:','Marietto' in L(b));a.click('#umore');a.click('#menu button:has-text("Invisibile")');via(b,'Marietto');print('invisibile: sparisce');a.click('#umore');a.click('#menu button:has-text("In linea")');ha(b,'Marietto',45000)
    a.reload();a.wait_for_selector('#stato[data-su="1"]');print('riaperta la pagina: cerca ancora?',a.is_visible('#visibile'));via(b,'Marietto');print('e B non lo vede piu')
    r.evaluate("(()=>{const i=JSON.parse(localStorage.oicq15_io);i.num='111-222-333';localStorage.oicq15_io=JSON.stringify(i)})()");r.goto(O+'?cercadopo=9999&orav=25');r.wait_for_selector('#stato[data-su="1"]');apri(r);cerca(r,'Sao Paulo');b.wait_for_selector('[aria-label="Aggiungi Terzo"]',timeout=20000);b.click('[aria-label="Aggiungi Terzo"]');b.wait_for_function("document.querySelector('#viciniGente').textContent.includes('non è il suo')",timeout=15000);print('numero falso: rifiutato');b.click('[aria-label="Nascondi Terzo"]');b.wait_for_timeout(1000);print('nascosto:','Terzo' not in L(b))
    r.wait_for_function("document.querySelector('#viciniTesto').textContent.includes('passate due')",timeout=40000);print('scaduta:',X(r),'| striscia',r.is_visible('#visibile'))
    n=len(F.arch);b.click('#viciniNo');b.wait_for_timeout(1500);n=len(F.arch);b.wait_for_timeout(45000);print('nessuno cerca: annunci in 45 s',sum(e['kind']==24243 and e['pubkey'] not in {p.evaluate("JSON.parse(localStorage.oicq15_io).k") for p in PP} for e in F.arch[n:]))
    tx=json.dumps(F.arch);print('in chiaro sul relay:',[x for x in('ziomario','Marietto','aulo') if x in tx]);print('errori',ER);br.close()
