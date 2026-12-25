s=open('/home/claude/p13/banco/guasti.py').read();i=s.index("with sync_playwright()");exec(s[:i]);import tempfile
F.extensions_map['.webmanifest']='application/manifest+json';V={'v':None};g0=F.do_GET
def g(self):
    if self.path.startswith('/versione.txt') and V['v']:
        b=V['v'].encode();self.send_response(200);self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
    if self.path.startswith('/?v='):
        V['caricata']=self.path;b=open('/home/claude/p13/OpenICQ_rete/index.html').read().replace('"'+open('/home/claude/p13/OpenICQ_rete/versione.txt').read().strip()+'"','"099"').encode();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
    return g0(self)
F.do_GET=g
with sync_playwright() as pw:
    c=pw.chromium.launch_persistent_context(tempfile.mkdtemp(),executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox'],viewport=dict(width=390,height=800));p=c.pages[0];p.goto(P0);p.wait_for_timeout(1500)
    print('installabile, errori:',c.new_cdp_session(p).send('Page.getInstallabilityErrors')['installabilityErrors'])
    p.evaluate("()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.CHIESTO=(window.CHIESTO||0)+1};e.userChoice=Promise.resolve({outcome:'dismissed'});dispatchEvent(e)}")
    p.fill('#mioNome','Marco');p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');p.wait_for_timeout(300);print('dopo il collegamento propone:',p.is_visible('#mettiIcona'));p.click('#mettiIcona');print('un tocco apre la richiesta',p.evaluate('window.CHIESTO')==1)
    p.evaluate("()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.CHIESTO++};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)}");print('striscia con pulsante',p.is_visible('#mettiIcona'));p.screenshot(path='/home/claude/p13/banco/q1.png')
    p.evaluate("()=>dispatchEvent(new Event('appinstalled'))");print('dopo installazione:',p.inner_text('#icona').replace('\n',' '));p.screenshot(path='/home/claude/p13/banco/q2.png')
    p.evaluate("()=>{navigator.share=async d=>{window.D=d}}");p.click('#invita');print('invito:',p.evaluate('window.D.url'))
    V['v']='099';p.reload();p.wait_for_timeout(5000);print('aggiornamento automatico: caricata',V.get('caricata'),'| indirizzo',p.url,'| utente',p.inner_text('#nome'));V['caricata']=None;p.wait_for_timeout(3000);print('dopo ricarica:',p.inner_text('#icona').replace('\n',' '));print('nessun ciclo:',V['caricata'] is None);c.close()
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']);c=b.new_context(viewport=dict(width=390,height=800),user_agent='Mozilla/5.0 (Android 13; Mobile; rv:162.0) Gecko/162.0 Firefox/162.0');p=c.new_page();V['v']=None;p.goto(P0);p.fill('#mioNome','x');p.click('#entra button');p.wait_for_selector('#stato[data-su="1"]');print('Firefox:',p.inner_text('#icona').replace('\n',' '));b.close()
