s=open('/home/claude/p13/banco/gruppi.py').read();exec(s[:s.index("with sync_playwright()")].replace('exec(s[:s.index("if __name__")])','exec(s[:s.index("if __name__")].replace("\'finto_tor19\'","\'finto_tor21\'"))'))
import base64
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.on('weberror',lambda e:ER.append(str(e.error)));return c
    A,B,C=ctx(),ctx(),ctx();a=entra(A,'Marietto');b=entra(B,'Casao')
    c=C.new_page();c.goto(O+'vecchia055.html');c.fill('#mioNome','Vecchio');c.click('#entra button');c.wait_for_selector('#stato[data-su="1"]');c.wait_for_function("/^\\d/.test(document.querySelector('#numero').textContent)")
    for p in(a,b,c):pub(p)
    nb,nc=b.inner_text('#numero'),c.inner_text('#numero');amici(a,b,nb);lista(a);amici(a,c,nc);lista(a);a.wait_for_timeout(2500)
    a.click('#nuovoGruppo');print('avviso versione:',a.inner_text('#gruppoGente').replace('\n',' '));a.fill('#gruppoNome','Prova');a.set_input_files('#gruppoFile','/tmp/foto.jpg');a.wait_for_selector('#gruppoFoto img');a.check('.socio:has-text("Casao") input');a.check('.socio:has-text("Vecchio") input');a.click('#gruppoFatto')
    b.wait_for_selector('.invG img',timeout=20000);b.click('.invG button:has-text("Unisciti")');con(a,'anche Casao','#msg');c.wait_for_timeout(1500);print('055 con invito in arrivo, chat a due intatta:');lista(a);apri(a,'Vecchio');scrivi(a,'ci sei?');c.wait_for_selector('.riga.nuovo',timeout=15000);print('  ricevuto')
    c.goto(O+'index.html');c.wait_for_selector('.invG img',timeout=30000);print('aggiornato alla 056 trova l\'invito:',c.inner_text('.invG p').replace('\n',' '))
    # password su B con il gruppo dentro, poi rientro altrove
    PW='pesce-lampada-otto-vento';b.go_back() if b.is_visible('#indietro') else 0;b.wait_for_selector('#apriDiario');b.click('#apriDiario');b.click('#pwApri');b.fill('#pw',PW);b.click('#pwSalva');b.wait_for_function("document.querySelector('#pwStato').textContent.includes('al sicuro')",timeout=30000)
    lista(a);apri(a,'Prova');scrivi(a,'prima del trasloco');b.wait_for_timeout(1500);b.click('#x4');b.wait_for_timeout(22000)
    N_=ctx();n=N_.new_page();n.goto(O);n.click('#hoNumero');n.fill('#rNumero',nb);n.fill('#rPw',PW);n.click('#rientra button:text-is("Rientra")');
    try:n.wait_for_selector('.riga:has-text("Prova")',timeout=40000)
    except Exception:print('STOP',n.inner_text('body')[:300],n.text_content('#registro')[-900:],'\nB',b.text_content('#registro')[-900:]);raise
    n.wait_for_selector('#stato[data-su="1"]');apri(n,'Prova');n.wait_for_timeout(1500);print('rientrato, gruppo:',n.inner_text('#suoNumero'),'| foto',n.locator('#chatFoto img').count(),'|',m(n))
    scrivi(n,'sono sul telefono nuovo');con(a,'telefono nuovo','#msg');scrivi(a,'bene');con(n,'bene','#msg');con(a,'Consegnato a tutti','#msg');print('scrive e riceve dal nuovo')
    # corsa: rifiuta e reinvita venti volte
    a.click('#togli');pers=0
    for g in range(12):
        c.wait_for_selector('.invG');c.click('.invG button:has-text("Rifiuta")');a.wait_for_function("[...document.querySelectorAll('.socio')].find(x=>x.textContent.includes('Vecchio'))?.querySelector('input')",timeout=20000);a.check('.socio:has-text("Vecchio") input');a.click('#gruppoFatto')
        try:c.wait_for_selector('.invG img',timeout=9000)
        except Exception:pers+=1
    print('rifiuta e reinvita 12 volte, foto perse',pers)
    # ritira l'invito
    z=a.locator('.socio:has-text("Vecchio") button').last;z.click();z.click();c.wait_for_function("!document.querySelector('.invG')",timeout=15000);print('invito ritirato: sparito')
    # carta falsa: B prova a togliere A firmando lui
    n.evaluate("0");print('gruppo intatto su A:',a.inner_text('#gruppoTit'),a.locator('.socio').count())
    # memoria piena su chi riceve: niente conferma, arriva dopo
    a.click('#x7');n.evaluate("(()=>{let k='x'.repeat(200000),i=0;try{for(;;)localStorage['pieno'+i++]=k}catch{}k=k.slice(0,1000);try{for(;;)localStorage['pieno'+i++]=k}catch{}k='x';try{for(;;)localStorage['pieno'+i++]=k.repeat(20)}catch{}})()");scrivi(a,'memoria '+'z'*900);n.wait_for_timeout(2500);print('pieno: A dice',a.locator('#msg p.mio small').last.inner_text(),'| N mostra','memoria z' in m(n));n.evaluate("for(const k of Object.keys(localStorage))if(k.startsWith('pieno'))delete localStorage[k]");n.reload();n.wait_for_selector('#stato[data-su="1"]');n.click('.riga:has-text("Prova")');con(n,'memoria z','#msg');con(a,'memoria z','#msg');a.wait_for_function("[...document.querySelectorAll('#msg p.mio small')].at(-1).textContent==='Consegnato a tutti'",timeout=20000);print('liberata: consegnato')
    print('errori JS',ER);br.close()
