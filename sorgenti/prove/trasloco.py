import sys;s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")].replace("'finto_tor19'","'finto_tor21'"))
UA='Mozilla/5.0 (Android 16; Mobile; rv:153.0) Gecko/153.0 Firefox/153.0';N=O.replace('localhost','127.0.0.1');assert N!=O
G=lambda p,k:json.loads(p.evaluate("k=>localStorage['oicq15_'+k]||'null'",k));T_=lambda p:sorted(m['t'] for m in G(p,'msg'))
su=lambda p:p.wait_for_selector('#stato[data-su="1"]',timeout=30000)
def passa(p):
    p.evaluate("document.querySelector('#mettiIcona').click()");p.wait_for_function("localStorage.oicq15_passato",timeout=20000);return json.loads(p.evaluate("localStorage.oicq15_passato"))['K']
def scrivi(p,t):
    if not p.is_visible('#testo'):p.click('.riga')
    p.fill('#testo',t);p.click('#modulo button');p.wait_for_function("[...document.querySelectorAll('#msg .mio small')].pop().textContent==='Consegnato'",timeout=20000)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    C=br.new_context(viewport=dict(width=390,height=800),user_agent=UA);C.on('weberror',lambda e:ER.append(str(e.error)));B=br.new_context();a=entra(C,'Marietto');b=entra(B,'ziomario');amici(a,b);scrivi(a,'prima');scrivi(b,'risposta');k=G(a,'io')['k'];num=a.inner_text('#numero')
    K=passa(a);n=C.new_page();n.goto(N+'index.html#passa='+K);n.wait_for_selector('.riga',timeout=40000);su(n);print('ANDATA stesso numero',n.inner_text('#numero')==num,'stessa chiave',G(n,'io')['k']==k,'amici',len(G(n,'gente')),'messaggi',T_(n));scrivi(n,'dal nuovo indirizzo');scrivi(b,'ti leggo')
    a.goto(O+'index.html');a.wait_for_timeout(1500);print('vecchio indirizzo riaperto: fermo',a.is_visible('#passato'),not a.is_visible('#dentro'))
    if n.is_visible('#indietro'):n.click('#indietro')
    K=passa(n);a.goto('about:blank');a.goto(O+'index.html#passa='+K);a.wait_for_timeout(2500);print('RITORNO chiede:',a.is_visible('#arrivoSi') and a.inner_text('#arrivoTesto')[:140])
    if a.is_visible('#arrivoSi'):a.click('#arrivoSi')
    try:a.wait_for_selector('.riga',timeout=40000);su(a);print('  stessa chiave',G(a,'io')['k']==k,'messaggi',T_(a));scrivi(a,'tornato');print('  consegna dopo il ritorno: ok')
    except Exception as e:print('  NON torna:',str(e)[:90],a.inner_text('body')[:300].replace('\n',' '))
    print('errori',ER);br.close()
