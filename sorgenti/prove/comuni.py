import sys;s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")].replace("'finto_tor19'","'finto_tor23'"))
Q=O+'index.html?cercadopo=1&solidopo=1&respiro=1&rileggi=1'
P_,S_,N_='paresia','sprfrns','gpatxsm'
nomi=lambda p:sorted(x[0][:7] for x in json.loads(p.evaluate("localStorage.oicq15_relayBuoni||'[]'")))
es=lambda p:{k[5:12]:(v['x'],v.get('f')) for k,v in json.loads(p.evaluate("localStorage.oicq15_relayEsiti||'{}'")).items() if v['x']!='spento'}
reg=lambda p,*k:[x[1] for x in json.loads(p.evaluate("localStorage.oicq15_reg")) if any(y in x[1] for y in k)]
att=lambda p,js,t=60000:p.wait_for_function(js,timeout=t)
BU="JSON.parse(localStorage.oicq15_relayBuoni||'[]')"
ONI=lambda n:'ws://'+n+'b'*(56-len(n))+'.onion'
def amici(a,b):
    n=a.inner_text('#numero');b.click('#aggiungi');b.fill('#suo',n);b.click('#cerca button');a.wait_for_selector('.avviso button:has-text("Accetta")',timeout=40000);a.click('.avviso button:has-text("Accetta")')
    for p in(a,b):p.wait_for_selector('.riga',timeout=30000)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def tel(nome,rete,prima='',w=390,vai=True):
        c=br.new_context(viewport=dict(width=w,height=780));c.on('weberror',lambda e:ER.append(nome+' '+str(e.error)));p=c.new_page();p.set_default_timeout(30000)
        p.goto(O+'nulla');p.evaluate("([r,x])=>{localStorage.RETE=JSON.stringify(r);if(x)eval(x)}",[rete,prima]);p.goto(Q);p.fill('#mioNome',nome);p.click('#entra button:not([type])');return p
    ret=lambda p,r:p.evaluate("r=>{localStorage.RETE=JSON.stringify(r)}",r)
    # 1 basi spente: due nuovi con sottoinsiemi diversi si trovano
    a=tel('Alba',{P_:'ok',S_:'ok'});a.wait_for_timeout(2500);a.screenshot(path=FO+'q0.png');b=tel('Bruno',{S_:'ok',N_:'ok'},w=320)
    for p in(a,b):att(p,BU+'.length===2');p.wait_for_selector('#stato[data-su="1"]')
    print('1 basi spente: A',nomi(a),'B',nomi(b));amici(a,b);a.click('.riga');a.fill('#testo','ciao');a.click('#modulo button');att(a,"document.querySelector('#msg').textContent.includes('Consegnato')");print('  si trovano, si scrivono')
    a.click('#indietro');att(a,"document.querySelector('#relayStato').textContent.includes('su 2 dei 4')");a.click('#apriDiario');print('  stato:',a.inner_text('#relayStato'));a.screenshot(path=FO+'q1.png')
    big=[x for p in(a,b) for x in p.evaluate("window.SCRITTI") if x[1]==30078];print('  eventi di riempimento 30078:',big)
    for p in(a,b):p.context.close()
    # 2 tre extra salvati e tutti spenti
    F.arch.clear();vecchi=json.dumps([[f'vecchio{i}',ONI(f'vecchio{i}a'.replace('0','a').replace('1','c').replace('2','d')),9e15] for i in range(3)])
    p=tel('Tre',{P_:'ok',S_:'ok',N_:'ok'},"localStorage.oicq15_relayBuoni=JSON.stringify("+vecchi.replace('9000000000000000.0','Date.now()')+")");att(p,BU+'.length===6');print('2 tre extra morti:',nomi(p));p.context.close()
    # 3 primo tentativo fallito, secondo buono;  4 lettura si' scrittura no;  perde
    F.arch.clear();p=tel('Prova',{P_:'primono',S_:'rifiuta',N_:'perde'});att(p,BU+'.length===1');att(p,"!document.querySelector('#provaRelay').disabled",90000);print('3-4:',nomi(p),es(p));p.context.close()
    # 5 collegamento giu' per tutti: nessun relay segnato, poi torna
    F.arch.clear();p=tel('Giu',{'*':'giu'});att(p,"JSON.parse(localStorage.oicq15_reg).some(x=>x[1].includes('la colpa'))",200000);print('5 Tor giu per tutti: segnati',es(p),'| schermo:',p.inner_text('#stato'),'|',p.is_visible('#primaCerca') and p.inner_text('#primaCerca'));p.screenshot(path=FO+'q2.png')
    ret(p,{N_:'ok'});p.click('#primaCerca');att(p,BU+'.length===1',90000);p.wait_for_selector('#stato[data-su="1"]');print('  torna, tasto manuale dalla prima schermata:',nomi(p));p.context.close()
    # 6 presenza rifiutata: resta per i messaggi
    F.arch.clear();a=tel('Anna',{P_:'nopres'});b=tel('Bice',{P_:'nopres'})
    for p in(a,b):att(p,BU+'.length===1');p.wait_for_selector('#stato[data-su="1"]')
    n=a.inner_text('#numero');b.click('#aggiungi');b.fill('#suo',n);b.click('#cerca button');a.wait_for_selector('.avviso button:has-text("Accetta")',timeout=30000);a.click('.avviso button:has-text("Accetta")');att(b,"Object.values(JSON.parse(localStorage.oicq15_gente||'{}')).some(g=>g.pr)")
    att(a,"document.querySelector('#relayStato').textContent.includes('solo messaggi')",70000);print('6 presenza rifiutata:',a.inner_text('#relayStato') or a.evaluate("document.querySelector('#relayStato').textContent"));a.context.close();b.context.close()
    # 7 prima copia vera rifiutata: la posta continua
    F.arch.clear();p=tel('Copia',{'gnostr2':'ok',P_:'nocopie'});p.wait_for_selector('#stato[data-su="1"]');att(p,BU+'.length===1');p.click('#apriDiario');p.click('#pwApri');p.fill('#pw','cavallo giallo ride');p.click('#pwSalva');att(p,"JSON.parse(localStorage.oicq15_relayNoCopie||'{}').paresiah7")
    print('7 copia rifiutata:',reg(p,'copie'),'| numero su paresia',bool(p.evaluate("localStorage.oicq15_numero_paresiah7")),'| copie sul buono',sum(e['kind']==30078 and e['_r']=='gnostr2' for e in F.arch));p.context.close()
    # 8 amico segnala mentre il giro e' in corso
    F.arch.clear();am='amicorelay';p=tel('Coda',{'gnostr2':'ok',am:'ok',P_:'muto'});p.wait_for_selector('#stato[data-su="1"]');att(p,"document.querySelector('#provaRelay').disabled");p.evaluate("u=>{localStorage.oicq15_relayAmici=JSON.stringify([u,u])}",ONI(am));att(p,BU+".some(x=>x[0].startsWith('amicorela'))",200000);print('8 amico durante il giro: aggiunto',nomi(p),'aperture',p.evaluate("window.VISTE.amicore"));p.context.close()
    # 9 relay che perde la scheda: la si rimette
    F.arch.clear();p=tel('Perso',{'gnostr2':'ok'});p.wait_for_selector('#stato[data-su="1"]');att(p,"(JSON.parse(localStorage.oicq15_riletta||'{}')).gnostr2");F.arch[:]=[e for e in F.arch if e['kind']!=4243];p.evaluate("(()=>{const r=JSON.parse(localStorage.oicq15_riletta);r.gnostr2=1;localStorage.oicq15_riletta=JSON.stringify(r);const d=Date.now;Date.now=()=>d()+700000})()")
    att(p,"JSON.parse(localStorage.oicq15_reg).some(x=>x[1].includes('ha perso il tuo numero'))");p.wait_for_timeout(2500);print('9 scheda persa e rimessa:',sum(e['kind']==4243 and e['_r']=='gnostr2' for e in F.arch))
    print('errori',ER);br.close()
