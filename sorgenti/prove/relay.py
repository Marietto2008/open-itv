import sys;s=open('/home/claude/p13/banco/numeri.py').read();exec(s[:s.index("if __name__")].replace("'finto_tor19'","'finto_tor22'"))
N='ws://nuovorelay'+'a'*46+'.onion';O1=O+'index.html?cercadopo=2&copiaogni=1';O9=O+'index.html?cercadopo=9999&copiaogni=1'
def su(p):p.wait_for_selector('#stato[data-su="1"]',timeout=30000)
ann=lambda i,u:dict(id=f'{i:064x}',pubkey=f'{i:064x}',sig='0'*128,kind=30166,created_at=int(time.time()),content='',tags=[['d',u],['n','tor']])
F.arch+=[ann(1,N+'/'),ann(2,'ws://cattivo.example.com'),ann(3,'javascript:alert(1)')]
nomi=lambda p:[x[0] for x in json.loads(p.evaluate("localStorage.oicq15_relayBuoni||'[]'"))]
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.on('weberror',lambda e:ER.append(str(e.error)));return c
    A,B=ctx(),ctx(320);a=entra(A,'Marietto');b=entra(B,'ziomario');b.goto(O9);su(b);a.goto(O1);su(a)
    a.wait_for_function("JSON.parse(localStorage.oicq15_relayBuoni||'[]').length===3",timeout=90000);print('A trova da solo:',nomi(a),'| senza copie:',a.evaluate("localStorage.oicq15_relayNoCopie"))
    es=json.loads(a.evaluate("localStorage.oicq15_relayEsiti"));print('esiti:',{k[5:12]:v['x'] for k,v in es.items() if v['x']!='spento'},'spenti',sum(v['x']=='spento' for v in es.values()),'| estranei:',[k for k in es if 'cattivo' in k or 'java' in k])
    a.wait_for_timeout(3000);a.click('#apriDiario');print('schermo:',a.inner_text('#relayStato'),'|',a.inner_text('#provaRelay'));a.locator('#relayStato').scroll_into_view_if_needed();a.screenshot(path=FO+'rel1.png');a.click('#x')
    amici(a,b);print('B prima:',nomi(b));b.wait_for_function("JSON.parse(localStorage.oicq15_relayBuoni||'[]').length===3",timeout=60000);print('B impara da A:',nomi(b))
    b.click('#apriDiario');b.click('#pwApri');b.fill('#pw','cavallo giallo ride');b.click('#pwSalva');b.wait_for_function("document.querySelector('#pwStato').textContent.includes('al sicuro')",timeout=30000);nb=b.evaluate("document.querySelector('#numero').textContent");b.wait_for_timeout(4000)
    print('copie per relay:',{r:sum(e['kind']==30078 and e.get('_r')==r for e in F.arch) for r in {e.get('_r') for e in F.arch}})
    if b.is_visible('#x4'):b.click('#x4')
    if b.is_visible('#x'):b.click('#x')
    for p in(a,b):p.evaluate("localStorage.SPENTI='gnostr2'")
    a.wait_for_timeout(2500);a.click('.riga');a.fill('#testo','gnostr2 morto, passo lo stesso');a.click('#modulo button');a.wait_for_function("document.querySelector('#msg').textContent.includes('Consegnato')",timeout=30000);print('consegnato senza gnostr2')
    for p in(a,b):p.reload();su(p)
    print('riaperti senza gnostr2: collegati')
    C=ctx();c=C.new_page();c.goto(O9);c.evaluate("localStorage.SPENTI='gnostr2'");c.goto(O9);c.click('#hoNumero');c.fill('#rNumero',nb);c.fill('#rPw','cavallo giallo ride');c.keyboard.press('Enter');c.wait_for_selector('.riga',timeout=90000);print('rientro con gnostr2 morto:',c.inner_text('#nome'),c.inner_text('#numero')==nb,'amici',c.locator('.riga').count())
    a.wait_for_timeout(15000);from collections import Counter
    for _ in range(3):n=len(F.arch);a.wait_for_timeout(20000);print('20 s di quiete:',dict(Counter((e['kind'],e.get('_r')) for e in F.arch[n:])))
    print('errori',ER);br.close()
