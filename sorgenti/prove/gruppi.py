s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")])
import tempfile,subprocess
subprocess.run(['python3','-c','''
from PIL import Image;import random
im=Image.effect_noise((3000,2000),90).convert("RGB");e=im.getexif();e[0x010e]="SEGRETO LUOGO";im.save("/tmp/foto.jpg",exif=e,quality=90)'''],check=True)
def amici(a,b,nb):
    cerca(a,nb);a.wait_for_selector('.riga',timeout=20000);b.wait_for_selector('.avviso button:has-text("Accetta")',timeout=20000);b.click('.avviso button:has-text("Accetta")');a.wait_for_function("Object.values(JSON.parse(localStorage.oicq15_gente)).every(g=>g.pr)",timeout=20000)
con=lambda p,t,sel='#gente':p.wait_for_function("([s,t])=>document.querySelector(s).textContent.includes(t)",arg=[sel,t],timeout=20000)
m=lambda p:p.inner_text('#msg').replace('\n',' / ')
def scrivi(p,t):p.fill('#testo',t);p.click('#modulo button')
def lista(p):
    if p.is_visible('#indietro'):p.click('#indietro');p.wait_for_selector('#nuovoGruppo')
def apri(p,t):lista(p);p.click(f'.riga:has-text("{t}")')
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.on('weberror',lambda e:ER.append(str(e.error)));return c
    CC=[ctx(),ctx(),ctx(320),ctx()];N=['Marietto','Casao','Zio','Dora'];P=[entra(c,n) for c,n in zip(CC,N)];a,b,c,d=P
    for p in P:pub(p)
    num=[p.inner_text('#numero') for p in P]
    for i in(1,2,3):amici(a,P[i],num[i]);lista(a)
    print('tre amici ad A; fra loro non si conoscono. B ha contatti:',b.evaluate("Object.keys(JSON.parse(localStorage.oicq15_gente)).length"));c.screenshot(path=FO+'gr0.png')
    a.click('#nuovoGruppo');a.click('#gruppoFatto');print('senza nome:',a.inner_text('#gruppoEsito'));a.fill('#gruppoNome','Famiglia');a.click('#gruppoFatto');print('senza amici:',a.inner_text('#gruppoEsito'))
    a.set_input_files('#gruppoFile','/tmp/foto.jpg');a.wait_for_selector('#gruppoFoto img');a.check('.socio:has-text("Casao") input');a.check('.socio:has-text("Zio") input');a.screenshot(path=FO+'gr1.png');a.click('#gruppoFatto');a.wait_for_selector('#chat');print('creato:',a.inner_text('#conChi'),'|',a.inner_text('#suoNumero'),'| posso scrivere:',a.is_enabled('#testo'))
    fo=a.evaluate("Object.values(JSON.parse(localStorage.oicq15_gruppi))[0].f");import base64;print('foto',len(fo),'caratteri, EXIF rimasto:',b'SEGRETO' in base64.b64decode(fo.split(',')[1]))
    for p in(b,c):p.wait_for_selector('.invG img',timeout=20000)
    print('B vede:',b.inner_text('.invG').replace('\n',' '));b.screenshot(path=FO+'gr2.png');c.screenshot(path=FO+'gr3.png');b.click('.invG button:has-text("Unisciti")');con(a,'Ora c’è anche Casao','#msg');print('A scrive a',a.is_enabled('#testo'))
    scrivi(a,'ciao famiglia');con(b,'ciao famiglia','#msg');con(a,'Consegnato a tutti','#msg');c.wait_for_timeout(500);print('C, solo invitato, legge?','ciao famiglia' in c.evaluate("localStorage.oicq15_msg||''"))
    c.click('.invG button:has-text("Unisciti")');con(b,'Ora c’è anche Zio','#msg');scrivi(b,'ciao Zio, sono Casao');con(c,'sono Casao','#msg');con(a,'sono Casao','#msg');scrivi(c,'eccomi');con(b,'eccomi','#msg');con(a,'eccomi','#msg');con(c,'Consegnato a tutti','#msg')
    print('A:',m(a));print('B:',m(b));print('C:',m(c));b.screenshot(path=FO+'gr4.png');c.screenshot(path=FO+'gr5.png')
    # C chiuso: riceve al ritorno, una volta sola
    c.goto('about:blank');scrivi(a,'sei via?');con(b,'sei via?','#msg');con(a,'Consegnato a 1 di 2','#msg');c.goto(O+'index.html');c.wait_for_selector('.riga.nuovo',timeout=30000);print('C titolo',c.title());apri(c,'Famiglia');print('al ritorno, copie:',m(c).count('sei via?'));a.wait_for_function("!document.querySelector('#msg').textContent.includes(' di 2')",timeout=20000);print('A: ora consegnato a tutti')
    # info, nome, foto, aggiungere uno sconosciuto del gruppo, invitare D
    b.click('#togli');b.wait_for_function("!document.querySelector('#gruppoGente').textContent.includes('…')",timeout=30000);print('info B:',b.inner_text('#gruppoGente').replace('\n',' '),'| B puo cambiare nome:',b.is_visible('#gruppoRinomina'));b.screenshot(path=FO+'gr6.png');b.go_back();print('indietro -> chat',b.is_visible('#chat'),b.inner_text('#conChi'))
    a.click('#togli');a.fill('#gruppoNome','Famiglia Rossi');a.click('#gruppoRinomina');con(b,'Famiglia Rossi','#conChi');a.check('.socio:has-text("Dora") input');a.click('#gruppoFatto');a.screenshot(path=FO+'gr7.png');d.wait_for_selector('.invG img',timeout=20000);d.click('.invG button:has-text("Rifiuta")');a.wait_for_function("[...document.querySelectorAll('.socio')].find(x=>x.textContent.includes('Dora')).querySelector('input')",timeout=20000);print('D ha rifiutato, D vede:',d.locator('.invG').count())
    a.check('.socio:has-text("Dora") input');a.click('#gruppoFatto');d.wait_for_selector('.invG img',timeout=20000);d.click('.invG button:has-text("Unisciti")');con(c,'Ora c’è anche Dora','#msg');print('reinvitata, entra')
    # tolto
    z=a.locator('.socio:has-text("Zio") button').last;z.click();z.click();con(c,'Non fai più parte','#msg');print('C tolto: puo scrivere',c.is_enabled('#testo'));a.click('#x7');scrivi(a,'senza zio');con(d,'senza zio','#msg');con(b,'senza zio','#msg');c.wait_for_timeout(1200);print('C riceve ancora:','senza zio' in m(c))
    # A (amministra) esce: passa a chi c'e' da piu' tempo
    a.click('#togli');a.click('#gruppoEsci');a.click('#gruppoEsci');con(b,'Ora il fondatore sei tu','#msg');con(d,'fondatore è Casao','#msg');a.wait_for_timeout(500);print('A dopo: gruppi in lista',a.locator('.riga:has-text("Famiglia")').count(),'| chat aperta',a.is_visible('#chat'))
    scrivi(d,'chi comanda?');con(b,'chi comanda?','#msg');con(d,'Consegnato a tutti','#msg');a.wait_for_timeout(800);print('A riceve ancora:','chi comanda' in a.evaluate("localStorage.oicq15_msg"))
    b.click('#togli');z=b.locator('.socio:has-text("Dora") button:has-text("Aggiungi")');b.wait_for_function("!document.querySelector('#gruppoGente').textContent.includes('…')",timeout=30000);z.click();d.wait_for_timeout(100);lista(d);d.wait_for_selector('.avviso button:has-text("Accetta")',timeout=25000);print('B aggiunge Dora dal gruppo:',d.inner_text('.avviso').replace('\n',' '))
    d.wait_for_timeout(2500);print('posta e conferme rimaste',[p.evaluate("[Object.entries(JSON.parse(localStorage.oicq15_posta)).map(([k,v])=>k[0]+Object.keys(v.a).length).join(),Object.keys(JSON.parse(localStorage.oicq15_conf)).length]") for p in P])
    for p in P:p.reload();p.wait_for_selector('#stato[data-su="1"]')
    d.wait_for_timeout(1500);print('dopo ricarica D:',d.inner_text('.riga >> nth=0').replace('\n',' '),'| C:',c.inner_text('.riga >> nth=0').replace('\n',' '))
    tx=json.dumps(F.arch);print('in chiaro sul relay:',[x for x in('Famiglia','Casao','ciao','image/jpeg',*num) if x in tx],'buste',len(F.arch),'piu grande',max(len(json.dumps(e)) for e in F.arch));print('320 sfora:',c.evaluate('document.documentElement.scrollWidth>innerWidth'));print('errori JS',ER);br.close()
