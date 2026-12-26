FO='/home/claude/p13/banco/'
s=open('/home/claude/p13/banco/guasti.py').read();i=s.index("with sync_playwright()");exec(s[:i])
UA='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
BIP="()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.CH=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)}"
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);ER=[]
    for w in(320,390):
        c=br.new_context(viewport=dict(width=w,height=760),user_agent=UA);c.on('weberror',lambda e:ER.append(str(e.error)));p=c.new_page();p.goto(P0);p.fill('#mioNome','Marietto');p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]')
        S=lambda:(p.inner_text('#rimettiTitolo'),p.inner_text('#rimettiTesto').replace('\n',' '),p.inner_text('#rimettiOra') if p.is_visible('#rimettiOra') else '—')
        p.click('#creaIcona');print('appena aperto:',S());p.evaluate(BIP);p.wait_for_timeout(200);print('Chrome pronto:',S());p.click('#rimettiOra');p.wait_for_timeout(300);print('domanda di Chrome',p.evaluate('window.CH')==1,'| poi:',S())
        # Chrome ripiega sul collegamento e continua a dire che l'app non c'e': non se ne deve aggiungere un'altra
        for g in range(4):
            p.evaluate("window.CH=0");p.evaluate(BIP);p.wait_for_timeout(150);print('  ripete',g,'tasto visibile',p.is_visible('#rimettiOra'),end=';')
            if p.is_visible('#rimettiOra'):p.click('#rimettiOra')
            print(' domande',p.evaluate('window.CH'))
        p.reload();p.wait_for_selector('#stato[data-su="1"]');p.evaluate(BIP);p.wait_for_timeout(300);print('riaperta: striscia',p.is_visible('#icona'));p.click('#creaIcona');print('metti di nuovo:',S());p.screenshot(path=FO+f'j{w}.png')
        p.click('#rimettiOra');p.wait_for_timeout(300);print('cancellate -> nuova domanda',p.evaluate('window.CH')==1,S()[1][:30])
        # app vera: Chrome tace finche' non si ricarica
        p.reload();p.wait_for_selector('#stato[data-su="1"]');p.click('#creaIcona');p.click('#rimettiOra');p.wait_for_timeout(500);p.wait_for_selector('#rimettiBox:not([hidden])',timeout=9000);print('ricaricata e riaperta da sola:',S());p.evaluate(BIP);p.wait_for_timeout(200);print('  Chrome pronto:',S());p.click('#x3')
        p.click('#togliIcona');print('cancella:',S()[0],S()[2]);p.click('#rimettiOra');print('  poi:',S()[1:]);c.close()
    # telefono che aveva gia' icone dalle versioni prima
    c=br.new_context(user_agent=UA);p=c.new_page();p.goto(P0);p.fill('#mioNome','Vecchio');p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');p.evaluate("localStorage.oicq15_iconaVista='1'");p.reload();p.wait_for_selector('#stato[data-su="1"]');p.evaluate(BIP);p.click('#creaIcona');print('telefono con icone vecchie:',S()[1][:60],'|',S()[2]);print('errori',ER);br.close()
