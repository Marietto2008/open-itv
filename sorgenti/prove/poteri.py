s=open('/home/claude/p13/banco/gruppi.py').read();exec(s[:s.index("with sync_playwright()")])
B=lambda p,n,t:p.locator('.socio').filter(has_text=re.compile('^'+n)).locator(f'button:text-is("{t}")')
tasti=lambda p:{x.locator('p').inner_text().split('\n')[0]:[x.locator('p').inner_text().split('\n')[2:],x.locator('button').all_text_contents()] for x in p.locator('.socio').all()}
def info(p):p.click('#togli');p.wait_for_selector('.socio')
def via(p):p.click('#x7');p.wait_for_selector('#gruppo',state='hidden')
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.on('weberror',lambda e:ER.append(str(e.error)));return c
    N=['Fondo','Oper','Zio','Dora'];CC=[ctx(320),ctx(),ctx(),ctx()];P=[entra(c,n) for c,n in zip(CC,N)];a,b,c,d=P
    for p in P:pub(p)
    for p in(b,c,d):amici(a,p,p.inner_text('#numero'));lista(a)
    a.click('#nuovoGruppo');a.fill('#gruppoNome','Canale');[x.check() for x in a.locator('.socio input').all()];a.click('#gruppoFatto')
    for p in(b,c,d):p.wait_for_selector('.invG');p.click('.invG button:has-text("Unisciti")');p.wait_for_timeout(700)
    for p in(b,c,d):p.wait_for_function("document.querySelector('#suoNumero').textContent.split(',').length===4",timeout=20000)
    info(c);print('senza poteri vede:',tasti(c));via(c);info(a);a.wait_for_function("document.querySelectorAll('.poteri button').length===9");print('fondatore vede:',tasti(a));a.screenshot(path=FO+'po1.png')
    B(a,'Oper','Dai i poteri').click();con(b,'Ora hai i poteri','#msg');con(c,'Oper ora ha i poteri','#msg');info(b);print('chi ha i poteri vede:',tasti(b));b.screenshot(path=FO+'po2.png')
    # il fondatore e' spento: i poteri valgono lo stesso
    a.goto('about:blank');B(b,'Zio','Silenzia').click();con(c,'Oper ti ha silenziato','#msg');con(d,'Oper ha silenziato Zio','#msg');print('fondatore spento, Zio silenziato: puo scrivere',c.is_enabled('#testo'),'|',c.inner_text('#etichetta'));c.screenshot(path=FO+'po3.png')
    # Zio trucca il telefono e scrive lo stesso
    c.evaluate("(()=>{const g=JSON.parse(localStorage.oicq15_gruppi);for(const x in g)for(const k in g[x].m)delete g[x].m[k].z,delete g[x].m[k].zt;for(const x in g)g[x].ord=[];localStorage.oicq15_gruppi=JSON.stringify(g)})()");c.reload();c.wait_for_selector('#stato[data-su="1"]');c.click('.riga:has-text("Canale")');scrivi(c,'parlo lo stesso');d.wait_for_timeout(2500);print('telefono truccato, lo sentono:','parlo lo stesso' in m(d),'parlo lo stesso' in b.evaluate('localStorage.oicq15_msg'))
    # torna il fondatore: ha l'ordine, e la sua carta non lo cancella
    a.goto(O+'index.html');a.wait_for_selector('#stato[data-su="1"]');a.click('.riga:has-text("Canale")');con(a,'Oper ha silenziato Zio','#msg');print('fondatore al ritorno lo sa, sente Zio:','parlo lo stesso' in m(a));con(c,'silenziato','#msg');c.wait_for_function("document.querySelector('#testo').disabled",timeout=20000);print('la carta nuova rimette in silenzio il telefono truccato')
    info(a);a.fill('#gruppoNome','Canale due');a.click('#gruppoRinomina');con(d,'Canale due','#conChi');c.wait_for_timeout(500);print('dopo una carta nuova Zio resta in silenzio:',c.is_disabled('#testo'))
    B(b,'Zio','Ridai la parola').click();c.wait_for_function("!document.querySelector('#testo').disabled",timeout=20000);scrivi(c,'grazie');con(d,'grazie','#msg');con(b,'grazie','#msg');print('ridata la parola')
    # caccia
    B(b,'Zio','Caccia').click();b.click('.socio button:text-is("Sicuro?")');con(c,'Oper ti ha cacciato','#msg');con(d,'Oper ha cacciato Zio','#msg');con(a,'Oper ha cacciato Zio','#msg');print('cacciato: puo scrivere',c.is_enabled('#testo'),'| D:',d.inner_text('#suoNumero'))
    # Dora si da' i poteri da sola e prova a cacciare fondatore e Oper
    d.evaluate("(()=>{const g=JSON.parse(localStorage.oicq15_gruppi),k=JSON.parse(localStorage.oicq15_io).k;for(const x in g){g[x].m[k].op=1;for(const z in g[x].m)if(z!==k)delete g[x].m[z].op;g[x].am=k}localStorage.oicq15_gruppi=JSON.stringify(g)})()");d.reload();d.wait_for_selector('#stato[data-su="1"]');d.click('.riga:has-text("Canale")');info(d);B(d,'Fondo','Caccia').click();d.click('.socio button:text-is("Sicuro?")');d.wait_for_timeout(2500);print('Dora si finge potente: A',a.inner_text('#suoNumero'),'| B',b.inner_text('#suoNumero'))
    # Oper prova a ordinare contro il fondatore, truccando la sua carta
    b.evaluate("(()=>{const g=JSON.parse(localStorage.oicq15_gruppi),k=JSON.parse(localStorage.oicq15_io).k;for(const x in g){window.F0=g[x].am;g[x].am='f'.repeat(64)}localStorage.oicq15_gruppi=JSON.stringify(g)})()");b.reload();b.wait_for_selector('#stato[data-su="1"]');b.click('.riga:has-text("Canale")');info(b);B(b,'Fondo','Caccia').click();b.click('.socio button:text-is("Sicuro?")');a.wait_for_timeout(2500);print('Oper contro il fondatore: A sta nel gruppo:',a.inner_text('#suoNumero'),a.is_enabled('#testo'))
    # togli i poteri
    B(a,'Oper','Togli i poteri').click();a.wait_for_timeout(600);print('poteri tolti:',tasti(a))
    print('errori JS',ER);br.close()
