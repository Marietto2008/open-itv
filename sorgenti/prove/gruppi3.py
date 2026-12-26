s=open('/home/claude/p13/banco/gruppi.py').read();exec(s[:s.index("with sync_playwright()")])
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.on('weberror',lambda e:ER.append(str(e.error)));return c
    P=[entra(ctx(),n) for n in('Marietto','Falsario','Dora')];a,b,d=P
    for p in P:pub(p)
    for p in(b,d):amici(a,p,p.inner_text('#numero'));lista(a)
    a.click('#nuovoGruppo');a.fill('#gruppoNome','Vero');a.check('.socio:has-text("Falsario") input');a.check('.socio:has-text("Dora") input');a.click('#gruppoFatto')
    for p in(b,d):p.wait_for_selector('.invG');p.click('.invG button:has-text("Unisciti")')
    con(b,'anche Dora','#msg') if 'anche Dora' in b.inner_text('#msg') else b.wait_for_timeout(2000)
    b.evaluate("(()=>{const g=JSON.parse(localStorage.oicq15_gruppi),k=JSON.parse(localStorage.oicq15_io).k;for(const x in g)g[x].am=k;localStorage.oicq15_gruppi=JSON.stringify(g)})()");b.reload();b.wait_for_selector('#stato[data-su="1"]');b.click('.riga:has-text("Vero")');b.click('#togli');b.fill('#gruppoNome','Rubato');b.click('#gruppoRinomina');z=b.locator('.socio:has-text("Marietto") button').last;z.click();z.click();b.wait_for_timeout(3000)
    print('il falsario crede di aver tolto Marietto:',b.locator('.socio').count(),'| A',a.inner_text('#conChi'),a.inner_text('#suoNumero'),'| D',d.inner_text('#conChi'),d.inner_text('#suoNumero'))
    scrivi(a,'tutto a posto');con(d,'tutto a posto','#msg');print('A e D si scrivono ancora')
    print('errori JS',ER);br.close()
