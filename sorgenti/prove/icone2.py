FO='/home/claude/p13/banco/'
s=open('/home/claude/p13/banco/guasti.py').read();i=s.index("with sync_playwright()");exec(s[:i])
UA='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
BIP="()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.CH=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)}"
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    for w in(320,390):
        c=br.new_context(viewport=dict(width=w,height=760),user_agent=UA);c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.goto(P0);p.fill('#mioNome','Marietto');p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]')
        S=lambda:(p.inner_text('#rimettiTitolo'),p.inner_text('#rimettiTesto').replace('\n',' '),p.inner_text('#rimettiOra') if p.is_visible('#rimettiOra') else '—')
        p.screenshot(path=FO+f'i{w}.png');p.click('#creaIcona');print('appena aperto:',S());p.evaluate(BIP);p.wait_for_timeout(200);print('Chrome pronto:',S());p.click('#rimettiOra');print('domanda di Chrome aperta',p.evaluate('window.CH')==1)
        p.evaluate("dispatchEvent(new Event('appinstalled'))");p.wait_for_timeout(200);print('creata:',S());p.click('#x3');p.click('#togliIcona');print('togli:',S());p.screenshot(path=FO+f'j{w}.png');p.click('#rimettiOra');print('password si apre',p.is_visible('#cassa'));p.click('#x4')
        p.reload();p.wait_for_selector('#stato[data-su="1"]');p.click('#creaIcona');print('riaperta, icona presente:',S());p.go_back();p.evaluate(BIP);p.click('#togliIcona');print('dopo averla tolta:',S());c.close()
    print('errori',ER);br.close()
