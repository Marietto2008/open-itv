import sys;sys.argv=['x'];s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")])
from selenium import webdriver
from selenium.webdriver.firefox.service import Service
import glob,os
G=[x for x in glob.glob('/home/claude/ff/**/geckodriver',recursive=True) if os.path.isfile(x) and os.access(x,os.X_OK)][0]
DPR=1.0
def ff(scala=100,w=500):
    o=webdriver.FirefoxOptions();o.binary_location='/home/claude/ff/firefox/bin/FirefoxApp/firefox';o.add_argument('-headless');o.add_argument(f'--width={w}');o.add_argument('--height=900')
    for k,x in {'layout.css.devPixelsPerPx':str(DPR),'network.proxy.type':0,'font.size.systemFontScale':scala,'general.useragent.override':'Mozilla/5.0 (Android 13; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0'}.items():o.set_preference(k,x)
    return webdriver.Firefox(options=o,service=Service(G,service_args=['--allow-system-access']))
def js(d,x):return d.execute_script('return '+x)
def finche(d,x,t=20):
    f=time.time()+t
    while time.time()<f:
        if js(d,x):return True
        time.sleep(.2)
    print('  SCADUTO:',x[:90]);return False
T="document.querySelector('%s').textContent"
def entraF(d,n):d.get(O+'index.html');d.execute_script("document.querySelector('#mioNome').value=arguments[0];document.querySelector('#entra').requestSubmit()",n);finche(d,"document.querySelector('#stato').dataset.su==='1'");finche(d,"localStorage.oicq15_numero_gnostr2>0")

def misura(d):return js(d,"""(()=>{const f=q=>{const e=document.querySelector(q),r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width};return {z:getComputedStyle(document.documentElement).getPropertyValue('--z'),larghezza:innerWidth,etichetta:+(f('#ingresso label')*devicePixelRatio).toFixed(0),sfora:document.documentElement.scrollWidth>innerWidth}})()""")
for nome,dpr,w,tz in(('normale',1.0,500,1),('pagina ingrandita x1,3 (larga 385)',1.3,500,1),('pagina ingrandita x1,8 (larga 278)',1.8,500,1),('solo testo x1,3',1.0,500,1.3),('solo testo x1,6',1.0,500,1.6)):
    DPR=dpr;d=ff(100,w)
    d.get(O+'index.html')
    if tz!=1:
        with d.context('chrome'):d.execute_script("gBrowser.selectedBrowser.textZoom=arguments[0]",tz)
        d.refresh();time.sleep(.5)
        with d.context('chrome'):d.execute_script("gBrowser.selectedBrowser.textZoom=arguments[0]",tz)
        time.sleep(.3);d.execute_script("dispatchEvent(new Event('resize'))")
    time.sleep(.5);m=misura(d);d.execute_script("document.documentElement.style.setProperty('--z','1')");print(nome,m,'| senza correzione',misura(d)['etichetta']);d.quit()
d=ff(100,500);entraF(d,'x');d.execute_script("document.querySelector('#meno').click();document.querySelector('#meno').click()");print('A- due volte',misura(d)['z']);d.refresh();time.sleep(1);print('ricordato',js(d,"document.documentElement.style.getPropertyValue('--z')"));d.quit()
