import sys;sys.argv=['x'];s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")].replace("'finto_tor19'","'finto_tor21'"))
O2=O+'index.html?copiaogni=1'
S="JSON.parse(localStorage.oicq15_%s||'null')"
def su(p):p.wait_for_selector('#stato[data-su="1"]',timeout=30000)
def cop():return [e for e in F.arch if e['kind']==30078]
def rientra(c,num,pw):
    p=c.new_page();p.goto(O2);p.click('#hoNumero');p.fill('#rNumero',num);p.fill('#rPw',pw);p.click('#rMostra');assert p.get_attribute('#rPw','type')=='text' and p.inner_text('#rMostra')=='Nascondi';p.screenshot(path=FO+'r.png');p.click('#rMostra');assert p.get_attribute('#rPw','type')=='password';p.click('#rientra button:text-is("Rientra")');return p
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.on('weberror',lambda e:ER.append(str(e.error)));return c
    A,B=ctx(),ctx(320);a=entra(A,'Marietto');b=entra(B,'ziomario');b.goto(O2);su(b);amici(a,b)
    a.click('.riga');a.fill('#testo','segreto di natale');a.click('#modulo button');a.wait_for_function("document.querySelector('#msg').textContent.includes('Consegnato')",timeout=15000)
    nb=b.inner_text('#numero');print('avviso:',b.inner_text('#avvisoPw').replace('\n',' '));b.click('#mettiPw');b.screenshot(path=FO+'pw1.png')
    for x in('corta','1234567890123',f'{nb}aaa','aaaaaaaaaaaaaa'):b.fill('#pw',x);b.click('#pwSalva');b.wait_for_timeout(150);print('  rifiuta',x,'->',b.inner_text('#pwEsito'))
    b.click('#pwProponi');P=b.input_value('#pw');print('proposta',P);b.click('#pwSalva');b.wait_for_function("document.querySelector('#pwStato').textContent.includes('al sicuro')",timeout=20000);print(b.inner_text('#pwEsito'),'|',b.inner_text('#pwStato'));b.screenshot(path=FO+'pw2.png')
    a.wait_for_function("Object.keys(JSON.parse(localStorage.oicq15_custodie||'{}')).length===1",timeout=20000);a.wait_for_timeout(2500);print('A custodisce;',b.inner_text('#pwStato'))
    tx=json.dumps(F.arch);print('in chiaro sul relay:',[x for x in('ziomario','segreto di natale',nb,P) if x in tx],'| eventi copia',len(cop()))
    # quiete: niente scritture inutili
    n=len(cop());b.wait_for_timeout(5000);print('copie in 5 s di quiete:',len(cop())-n)
    # password sbagliata, numero sbagliato
    C=ctx();c=rientra(C,nb,P+'x');c.wait_for_function("document.querySelector('#arrivoTesto').textContent.includes('Non ci')",timeout=30000);print('sbagliata:',c.inner_text('#arrivoTesto')[:75]);c.click('#arrivoNo');c.wait_for_selector('#ingresso');c.close()
    # rientro giusto da un altro browser
    b.click('#x4');c=rientra(C,nb,P);c.wait_for_selector('.riga',timeout=30000);su(c);print('RIENTRO:',c.inner_text('#nome'),c.inner_text('#numero')==nb);c.click('.riga');print('messaggi:',c.inner_text('#msg').replace('\n',' | '))
    b.wait_for_selector('#altrove:not([hidden])',timeout=40000) ;print('vecchio posto:',b.inner_text('#altrove .co p').strip())
    c.fill('#testo','sono in chrome');c.click('#modulo button');a.wait_for_function("document.querySelector('#msg').textContent.includes('sono in chrome')",timeout=15000);print('A riceve; ziomario in linea:',a.inner_text('#conChi'));c.goto(O2);su(c);c.wait_for_timeout(3000)
    # torna nel vecchio posto
    b.click('#tornaQui');b.wait_for_selector('.riga',timeout=30000);c.evaluate("document.querySelector('#umore').click()");c.locator('#menu button').nth(1).click(force=True);su(b);b.click('.riga');c.wait_for_selector('#altrove:not([hidden])',timeout=40000);print('chi rientra resta:',not b.is_visible('#altrove'));b.wait_for_timeout(2500);print('torna qui, messaggi:',b.locator('#msg p span').all_text_contents());print('e l\'altro si ferma')
    b.goto(O2);su(b);b.wait_for_timeout(2500)
    # il relay perde tutto: l'amico la rimette, e il telefono di b non c'e' piu'
    b.goto('about:blank');prima=len(cop());F.arch[:]=[e for e in F.arch if e['kind']!=30078];print('relay svuotato, copie',len(cop()),'(erano',prima,')');a.evaluate("localStorage.removeItem('oicq15_copieT_gnostr2')");a.reload();su(a)
    f=time.time()
    while not cop() and time.time()-f<20:a.wait_for_timeout(300)
    print('rimesse dall\'amico:',len(cop()));D=ctx();d=rientra(D,nb,P);d.wait_for_selector('.riga',timeout=30000);print('telefono nuovo:',d.inner_text('#nome'),'| amici',d.locator('.riga').count());su(d);d.goto(O2);su(d);d.wait_for_timeout(2500)
    # cambio password: la vecchia non apre piu'
    d.click('#apriDiario');d.click('#pwApri');d.fill('#pw','cavallo giallo ride');d.click('#pwSalva');d.wait_for_function("document.querySelector('#pwStato').textContent.includes('al sicuro')",timeout=20000);d.wait_for_timeout(1500);G=ctx();g1=rientra(G,nb,P);g1.wait_for_function("document.querySelector('#arrivoTesto').textContent.includes('Non ci')",timeout=30000);print('vecchia password dopo il cambio: rifiutata');g1.close();g2=rientra(G,nb,'cavallo giallo ride');g2.wait_for_selector('.riga',timeout=30000);print('nuova password: entra')
    print('errori',ER);br.close()
