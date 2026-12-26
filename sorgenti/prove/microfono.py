s=open('/home/claude/p13/banco/gruppi.py').read();exec(s[:s.index("with sync_playwright()")].replace('exec(s[:s.index("if __name__")])','exec(s[:s.index("if __name__")].replace("\'finto_tor19\'","\'finto_tor24\'"))'))
NEGA="void(navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException(%s,'NotAllowedError')})"
T=lambda p:p.inner_text('#callTesto').replace('\n',' / ')
R=lambda p,t:[x[1][:110] for x in json.loads(p.evaluate("localStorage.oicq15_reg")) if any(k in x[1] for k in t)]
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']);ER=[];P=[]
    for w,n,lim in((390,'Mario',0),(320,'Casao',1)):
        c=br.new_context(viewport=dict(width=w,height=753));c.add_init_script(f'window.LIMITE={lim}');c.on('weberror',lambda e:ER.append(str(e.error)));P.append(entra(c,n))
    a,b=P;pub(a);pub(b);amici(a,b,b.inner_text('#numero'));a.wait_for_function("document.querySelector('#gente').textContent.includes('In linea (1)')",timeout=20000);a.click('.riga')
    for m_ in("'Permission denied'","'Permission dismissed'","'Permission denied by system'"):
        b.evaluate(NEGA%m_);a.click('#chiamaVideo');b.wait_for_selector('#callSi:visible',timeout=20000);b.click('#callSi');b.wait_for_selector('#callEsci:visible',timeout=9000);a.wait_for_selector('#callEsci:visible',timeout=9000);print(m_);print('  Casao:',T(b));print('  Mario:',T(a))
        if 'dismissed' not in m_ and 'system' not in m_:b.screenshot(path=FO+'mi1.png');a.screenshot(path=FO+'mi2.png')
        a.click('#callEsci');b.click('#callEsci');a.wait_for_timeout(400)
    b.evaluate(NEGA%"'Permission denied'");b.click('.riga');b.click('#vocale');b.wait_for_timeout(300);b.screenshot(path=FO+'mi3.png')
    print('log di Casao:',R(b,('chiamata','microfono','Tor non')))
    for i in range(6):scrivi(a,f'messaggio {i}')
    b.wait_for_timeout(12000);t=b.evaluate('window.TENTATI');print('relay che limita: tentativi',len(t),'in',round((t[-1]-t[0])/1000),'s; note',R(b,('rallentare','rate-lim')));t=a.evaluate('window.TENTATI');print('relay che blocca: tentativi',len(t),'in',round((t[-1]-t[0])/1000),'s; note',R(a,('blocked',)))
    print('messaggi arrivati',sum(f'messaggio {i}' in b.inner_text('#msg') for i in range(6)),'consegnati',a.inner_text('#msg').count('Consegnato'));print('errori JS',ER);br.close()
