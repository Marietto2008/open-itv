import sys;sys.argv=['x'];s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")])
from selenium import webdriver
from selenium.webdriver.firefox.service import Service
import glob,os
G=[x for x in glob.glob('/home/claude/ff/**/geckodriver',recursive=True) if os.path.isfile(x) and os.access(x,os.X_OK)][0]
def ff(scala=100,w=500):
    o=webdriver.FirefoxOptions();o.binary_location='/home/claude/ff/firefox/bin/FirefoxApp/firefox';o.add_argument('-headless');o.add_argument(f'--width={w}');o.add_argument('--height=900')
    for k,x in {'network.proxy.type':0,'font.size.systemFontScale':scala,'general.useragent.override':'Mozilla/5.0 (Android 13; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0'}.items():o.set_preference(k,x)
    return webdriver.Firefox(options=o,service=Service(G))
def js(d,x):return d.execute_script('return '+x)
def finche(d,x,t=20):
    f=time.time()+t
    while time.time()<f:
        if js(d,x):return True
        time.sleep(.2)
    print('  SCADUTO:',x[:90]);return False
T="document.querySelector('%s').textContent"
def entraF(d,n):d.get(O+'index.html');d.execute_script("document.querySelector('#mioNome').value=arguments[0];document.querySelector('#entra').requestSubmit()",n);finche(d,"document.querySelector('#stato').dataset.su==='1'");finche(d,"localStorage.oicq15_numero_gnostr2>0")
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);A=br.new_context(viewport=dict(width=390,height=800));ER=[];A.on('weberror',lambda e:ER.append(str(e.error)))
    a=entra(A,'Marietto');na=a.inner_text('#numero');b=ff();entraF(b,'ziomario');print('Firefox dentro:',js(b,T%'#numero'))
    # 1. la richiesta di A arriva a B ma va persa (segnata come vista senza essere capita)
    cerca(a,js(b,T%'#numero'));finche(b,"document.querySelector('.avviso')!==null")
    b.execute_script("localStorage.oicq15_chiede='{}'");b.get('about:blank');a.wait_for_selector('.riga');print('richiesta persa, A:',g(a))
    a.evaluate("()=>{const g=JSON.parse(localStorage.oicq15_gente);for(const x of Object.values(g))for(const n in x.chi||{})x.chi[n]-=120000;localStorage.oicq15_gente=JSON.stringify(g)}");a.reload();b.get(O+'index.html')
    print('ripetuta e arrivata:',finche(b,"document.querySelector('.avviso')!==null"));b.execute_script("[...document.querySelectorAll('.avviso button')].find(x=>x.textContent==='Accetta').click()")
    a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')",timeout=15000);print('Chrome vede Firefox:',g(a),'| Firefox vede Chrome:',finche(b,"document.querySelector('#gente').textContent.includes('In linea (1)')"))
    a.click('.riga');a.fill('#testo','ciao volpe');a.click('#modulo button');a.wait_for_function("document.querySelector('#msg').textContent.includes('Consegnato')",timeout=15000);print('messaggio consegnato')
    # 2. icona: passaggio a Chrome
    print('striscia Firefox:',js(b,T%'#iconaTesto'),'|',js(b,T%'#mettiIcona'),'| visibile',js(b,"!document.querySelector('#icona').hidden"))
    b.execute_script("document.querySelector('#mettiIcona').click()");(finche(b,"!!localStorage.oicq15_passato",12) or print('  STATO',js(b,T%'#iconaTesto'),js(b,T%'#registro')[-600:]));time.sleep(1);print('Firefox:',js(b,T%'#passatoTesto'));K=js(b,"JSON.parse(localStorage.oicq15_passato).K")
    C=br.new_context(viewport=dict(width=390,height=800));C.on('weberror',lambda e:ER.append(str(e.error)));c=C.new_page();c.goto(O+'index.html#passa='+K);c.wait_for_selector('.riga',timeout=25000);c.wait_for_selector('#stato[data-su="1"]');print('Chrome nuovo:',c.inner_text('#nome'),c.inner_text('#numero'),'stesso numero',c.inner_text('#numero')==js(b,T%'#numero'),'| indirizzo',c.url);c.click('.riga');print('messaggi portati:',c.inner_text('#msg').replace('\n',' | '))
    c.fill('#testo','ora da Chrome');c.click('#modulo button');a.wait_for_function("document.querySelector('#msg').textContent.includes('ora da Chrome')",timeout=15000);print('A riceve dal nuovo posto')
    print('in chiaro sul relay:',[x for x in('ziomario','ciao volpe',K) if x in json.dumps(F.arch)]);b.get(O+'index.html');time.sleep(1.5);print('Firefox riaperto resta fermo:',js(b,"!document.querySelector('#passato').hidden&&document.querySelector('#dentro').hidden"))
    # chi ha gia' un'altra identita' in Chrome sceglie
    D=br.new_context();d=entra(D,'Altro');d.wait_for_timeout(300);d.goto(O+'index.html?z#passa='+K);d.wait_for_selector('#arrivoSi',timeout=20000);print('con identità già presente:',d.inner_text('#arrivoTesto'));d.click('#arrivoNo');d.wait_for_selector('#stato[data-su="1"]');print('tenuta:',d.inner_text('#nome'))
    b.quit()
    # 3. caratteri
    for sc in(100,130,160):
        x=ff(sc);x.get(O+'index.html');time.sleep(.6);print('scala Android',sc,'% | misurato',js(x,"document.documentElement.style.getPropertyValue('--z')"),'larghezza',js(x,'innerWidth'),'| altezza reale del testo',js(x,"(()=>{const e=document.querySelector('#ingresso label'),r=document.createRange();r.selectNodeContents(e);return +(r.getBoundingClientRect().width/innerWidth*100).toFixed(1)})()"),'% dello schermo');x.quit()
    print('errori',ER);br.close()
