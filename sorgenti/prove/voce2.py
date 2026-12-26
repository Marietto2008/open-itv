s=open('/home/claude/p13/banco/gruppi.py').read();exec(s[:s.index("with sync_playwright()")])
import wave,struct,math
w=wave.open('/tmp/parla.wav','wb');w.setparams((1,2,48000,0,'NONE',''));w.writeframes(b''.join(struct.pack('<h',int(9000*math.sin(i*2*math.pi*(300+200*math.sin(i/9000))/48000)*(.4+.6*abs(math.sin(i/7000))))) for i in range(48000*10)));w.close()
SP="""window.VOL=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t,da){const d=this.buffer.getChannelData(0);let e=0;for(const x of d)e+=x*x;VOL.push([Math.round(Math.sqrt(e/d.length)*1000)/1000,Math.round(this.buffer.duration*10)/10,Math.round((da||0)*10)/10]);return o.call(this,t,da)}"""
small=lambda p:p.locator('#msg p small').last.inner_text()
def fin(p,t,ms=30000):p.wait_for_function("t=>[...document.querySelectorAll('#msg p small')].at(-1)?.textContent.includes(t)",arg=t,timeout=ms)
def reg(p,ms):p.click('#vocale');p.wait_for_function("document.querySelector('#regTesto').textContent.startsWith('●')",timeout=9000);p.wait_for_timeout(ms)
chiavi_="new Promise(ok=>{const q=indexedDB.open('oicq13',1);q.onsuccess=()=>{const g=q.result.transaction('x').objectStore('x').getAllKeys();g.onsuccess=()=>{q.result.close();ok(g.result.filter(k=>/^v/.test(k)).map(k=>k.slice(0,5)))}}})"
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture=/tmp/parla.wav','--autoplay-policy=no-user-gesture-required']);ER=[]
    def ctx(w=390):c=br.new_context(viewport=dict(width=w,height=800));c.add_init_script(SP);c.on('weberror',lambda e:ER.append(str(e.error)));return c
    A,B=ctx(),ctx(320);a=entra(A,'Marietto');b=entra(B,'Casao')
    for p in(a,b):pub(p)
    na,nb=a.inner_text('#numero'),b.inner_text('#numero');amici(a,b,nb);lista(a);apri(a,'Casao');lista(b);apri(b,'Marietto')
    t=time.time();a.click('#vocale');a.wait_for_function("document.querySelector('#regTesto').textContent.includes('massimo')",timeout=135000);print('fermato da solo:',a.inner_text('#regTesto'));a.click('#regInvia');b.wait_for_selector('.voce',timeout=40000);y=a.evaluate("JSON.parse(localStorage.oicq15_msg).at(-1).voce");print('durata',y['s'],'pezzi',y['n']);b.click('.voce button');b.wait_for_timeout(900);print('B ascolta',b.evaluate('VOL.at(-1)'));fin(a,'Consegnato');print('busta piu grande',max(len(json.dumps(e)) for e in F.arch),'errori',ER);br.close()
