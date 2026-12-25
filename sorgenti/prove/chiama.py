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
    for w,nm in((390,'Marietto'),(320,'ziomario')):
        c=br.new_context(viewport=dict(width=w,height=760));c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.on('console',lambda m:ER.append(m.text) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
        p.add_init_script("""window.VOL=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t){const d=this.buffer.getChannelData(0);let e=0;for(const x of d)e+=x*x;VOL.push(Math.sqrt(e/d.length));return o.call(this,t)}""")
        p.goto(O+'?cercadopo=9999');p.fill('#mioNome',nm);p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');PP.append(p)
    a,b=PP;amici(a,b);a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')");b.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')")
    a.click('.riga');a.screenshot(path=FO+'c0.png');a.click('#chiamaVideo')
    b.wait_for_selector('#callSi:visible',timeout=15000);a.wait_for_function("document.querySelector('#callTesto').textContent.includes('squillando')");print('A:',T(a),vis(a),'| B:',b.inner_text('#callNome'),T(b),vis(b));b.screenshot(path=FO+'c1.png')
    f=time.time();b.click('#callSi');a.wait_for_selector('#callMuto:visible',timeout=30000);print('collegati in',round(time.time()-f,1),'s')
    for p in(a,b):p.wait_for_selector('#callLui:visible',timeout=20000)
    a.wait_for_timeout(9000)
    for nn,p in(('A',a),('B',b)):print(nn,p.inner_text('#callTempo'),'| tela',p.evaluate(MEDIA),'| voce suonata: pacchetti',p.evaluate('VOL.length'),'forte',round(p.evaluate('Math.max(...VOL)'),3),vis(p));p.screenshot(path=FO+f'c2{nn}.png')
    # muto
    a.click('#callMuto');a.wait_for_timeout(2500);b.evaluate('VOL.length=0');b.wait_for_timeout(1500);print('A muto, B sente',round(b.evaluate('Math.max(0,...VOL)'),4),a.inner_text('#callMuto'));a.click('#callMuto');b.evaluate('VOL.length=0');b.wait_for_timeout(2500);print('A riacceso, B sente',round(b.evaluate('Math.max(0,...VOL)'),3))
    a.click('#callCam');b.wait_for_function("document.querySelector('#callLui').hidden",timeout=8000);print('video A spento, B:',T(b));a.click('#callCam');b.wait_for_selector('#callLui:visible',timeout=10000);print('video A riacceso');a.click('#callGira');a.wait_for_timeout(1500);print('gira:',vis(a))
    # linea ingolfata per 4 s e ripresa
    RIT=3;a.wait_for_timeout(5000);print('linea a 3 s:',a.inner_text('#callTempo'),T(a));RIT=.2;a.wait_for_timeout(9000);print('ripresa:',a.inner_text('#callTempo'),'|',b.inner_text('#callTempo'))
    # la chat passa durante la chiamata, e aggiornamento bloccato
    a.click('#callFine');finita(b);print('chiude A | B:',T(b),b.inner_text('#callTempo'));esci(a,b);print('A torna in chat:',a.is_visible('#chat'),'| B:',b.is_visible('#gente'))
    for nn,p in(('A',a),('B',b)):print(nn,*reg(p)[-3:],sep='\n   ')
    # solo voce, rifiuto, annullo, persa, occupato
    a.click('#chiamaVoce');b.wait_for_selector('#callSi:visible');print('voce, B:',T(b),vis(b));b.click('#callSi');a.wait_for_selector('#callMuto:visible',timeout=30000);b.wait_for_timeout(2500);print('A:',a.inner_text('#callTempo'),T(a),vis(a));b.click('#callFine');finita(a);print('chiude B | A:',T(a));esci(a,b)
    a.click('#chiamaVoce');b.wait_for_selector('#callNo:visible');b.click('#callNo');finita(a);print('rifiuto, A:',T(a));esci(a,b)
    a.click('#chiamaVoce');b.wait_for_selector('#callNo:visible');a.wait_for_timeout(5500);a.click('#callFine');b.wait_for_function("document.querySelector('#callTesto').textContent.includes('smesso')");print('annullo, B:',T(b));esci(a,b);print('resta scritto:',a.locator('#msg p.mio span').last.inner_text())
    # insieme
    b.click('.riga');a.evaluate("document.querySelector('#chiamaVoce').click()");b.evaluate("document.querySelector('#chiamaVoce').click()")
    for p in(a,b):p.wait_for_selector('#callMuto:visible',timeout=30000)
    print('chiamati insieme: parlano');a.wait_for_timeout(1500)
    # linea tagliata
    b.evaluate("window.fetch=()=>new Promise(()=>{});0");a.wait_for_timeout(5000);print('silenzio 5 s:',T(a));finita(a,20000);print('caduta, A:',T(a),vis(a));a.screenshot(path=FO+'c3.png')
    tr=a.evaluate("[document.querySelector('#callIo').srcObject]");print('fotocamera rilasciata',tr==[None]);print('errori',ER);br.close()
