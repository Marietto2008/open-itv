s=open('/home/claude/p13/banco/guasti.py').read();i=s.index("with sync_playwright()");exec(s[:i])
UA='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox'])
    def nuovo(): 
        c=br.new_context(viewport=dict(width=390,height=800),user_agent=UA);p=c.new_page();p.goto(P0);p.fill('#mioNome','x');p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');p.wait_for_timeout(5500);return p
    def riapri(p,u=P0):p.goto('about:blank');p.goto(u);p.wait_for_selector('#stato[data-su="1"]');p.wait_for_timeout(5500);return p.is_visible('#icona') and p.inner_text('#iconaTesto')
    p=nuovo();print('prima volta:',p.is_visible('#icona') and p.inner_text('#iconaTesto'));p.click('#nienteIcona');print('dopo X:',riapri(p),riapri(p,P0.rstrip('/')+'/index.html'))
    p.evaluate("localStorage.removeItem('oicq15_niente');localStorage.oicq15_percorso='\"/altro/\"'");print('niente cancellato da un rientro o da un indirizzo cambiato:',riapri(p))
    p=nuovo();p.evaluate("addEventListener('click',e=>{const a=e.target.closest('a');if(a)e.preventDefault()},true)");p.click('#mettiIcona');p.wait_for_timeout(800);print('dopo Apri:',riapri(p),'|',riapri(p));br.close()
