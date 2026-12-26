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
VEC=open('/home/claude/open-itv/index.html').read();assert '"051"' in VEC
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def tel(nome,rete,prima='',w=390,vai=True):
        c=br.new_context(viewport=dict(width=w,height=780));c.on('weberror',lambda e:ER.append(nome+' '+str(e.error)));p=c.new_page();nome=='Vecchia' and p.route('**/index.html*',lambda r:r.fulfill(body=VEC,content_type='text/html; charset=utf-8'));p.set_default_timeout(30000)
        p.goto(O+'nulla');p.evaluate("([r,x])=>{localStorage.RETE=JSON.stringify(r);if(x)eval(x)}",[rete,prima]);p.goto(Q);p.fill('#mioNome',nome);p.click('#entra button:not([type])');return p
    ret=lambda p,r:p.evaluate("r=>{localStorage.RETE=JSON.stringify(r)}",r)
    a=tel('Vecchia',{'gnostr2':'ok',P_:'ok'});b=tel('Nuova',{'gnostr2':'ok',P_:'ok'})
    for p in(a,b):p.wait_for_selector('#stato[data-su="1"]')
    print([p.evaluate("document.querySelector('#versione').textContent") for p in(a,b)]);amici(a,b);b.click('.riga');b.fill('#testo','ciao');b.click('#modulo button');att(b,"document.querySelector('#msg').textContent.includes('Consegnato')");att(a,"JSON.parse(localStorage.oicq15_relayBuoni||'[]').some(x=>x[0]==='paresiah7')",90000);print('051 e 052 si parlano; la 051 impara dalla 052:',nomi(a));print('errori',ER);br.close()
