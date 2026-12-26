import{sonda}from'./sonda.js';
import{chiamata as avviaMedia,puoChiamare}from'./chiamata.js';
import {generateSecretKey,getPublicKey,finalizeEvent,verifyEvent} from 'nostr-tools/pure';
import * as nip44 from 'nostr-tools/nip44';
import {sha256} from '@noble/hashes/sha2.js';
import {scryptAsync} from '@noble/hashes/scrypt.js';
const $=s=>document.querySelector(s),dorme=ms=>new Promise(r=>setTimeout(r,ms)),T=x=>new TextEncoder().encode(x);
const BASE=[['oxtr','ws://oxtrdevav64z64yb7x6rjg4ntzqjhedm5b5zjqulugknhzr46ny2qbad.onion'],['gnostr2','ws://gnostr2jnapk72mnagq3cuykfon73temzp77hcbncn4silgt77boruid.onion']];
// Tre relay comuni, con l'indirizzo pubblicato dal gestore stesso (26-12-2026). Con gnostr2 fanno quattro: chi riesce su almeno tre ne ha sempre due in comune con chiunque altro.
// Non si danno per buoni: ogni telefono li prova prima di usarli, e hanno un posto loro che gli altri non possono occupare.
const COMUNI=['ws://paresiah7gsmksmsmisnrd5ujfyay4u4daq6wrkyo3qdltfs6rcyywyd.onion','ws://sprfrnsx2nhyc6mkkb4hi2hauq7kd3ckudkj3v7djbw4wopqfcotw4id.onion','ws://gpatxsm6gqqehe4i7ibqihhtannmhzxrj3zcp7vxrresj4hpeypdrdyd.onion'];
const Q0=new URLSearchParams(location.search),VERSIONE='059',KIND=4243,VIVO=24243,GIORNO=86400;
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),daHex=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),H=x=>/^[0-9a-f]{64}$/.test(x);
let pieno=false; // il telefono non accetta piu' dati: si dice, e non si conferma niente che non sia stato salvato
let fermo=false; // un'altra finestra ha preso il posto di questa: non scrivere piu' niente
const mem=(k,v)=>{if(v===undefined){try{return JSON.parse(localStorage['oicq15_'+k]??'null')}catch{return null}}if(fermo)return false;try{localStorage['oicq15_'+k]=JSON.stringify(v);if(k!=='reg')pieno=false;return true}catch{pieno=true;return false}};
// Ai due relay di partenza si aggiungono quelli che questo telefono ha provato e trovato buoni. Chi non risponde da tre giorni esce dalla lista.
const RELAY=[...BASE,...(mem('relayBuoni')||[]).filter(x=>Date.now()-Math.max(x[2],(mem('relayOk')||{})[x[0]]||0)<3*GIORNO*1000).map(x=>[x[0],x[1]])];
const errore=e=>String(e?.message||e).slice(0,200),sec=ms=>(ms/1000).toFixed(1).replace('.',',')+' s',ora=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),durata=s=>s<90?s+' s':Math.floor(s/60)+' min '+s%60+' s';
/* ---------- registro ---------- */
let R=mem('reg')||[];const nota=t=>{R.push([Date.now(),t]);R=R.slice(-250);mem('reg',R);disegnaReg()};
const disegnaReg=()=>{$('#registro').textContent=R.map(([d,t])=>new Date(d).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})+'  '+t).join('\n')};
/* Firefox ingrandisce tutto secondo i caratteri di Android: o il testo, o l'intera pagina, che allora diventa piu' stretta. Si misura e si compensa.
   Il resto lo sceglie la persona con A- e A+. */
let scala=1,testoVero=1;function misuraTesto(){const d=document.createElement('div');d.style.cssText='position:absolute;visibility:hidden;font:100px/1 monospace;white-space:pre;-moz-text-size-adjust:none;text-size-adjust:none';d.textContent='0'.repeat(10);const c=document.createElement('canvas').getContext('2d');document.body.append(d);c.font='100px monospace';
  testoVero=Math.max(.5,Math.min(4,d.getBoundingClientRect().width/c.measureText(d.textContent).width||1));d.remove();const largo=Math.min(1,Math.max(.6,innerWidth/(/Android.*Firefox\//.test(navigator.userAgent)?393:360))),mio=mem('caratteri')||1;scala=Math.max(.5,Math.min(1.5,largo/Math.max(1,testoVero)*mio));document.documentElement.style.setProperty('--z',scala.toFixed(3))}
misuraTesto();addEventListener('resize',misuraTesto);const piu=x=>()=>{mem('caratteri',Math.round(Math.max(.6,Math.min(1.4,(mem('caratteri')||1)+x))*10)/10);misuraTesto()};$('#meno').onclick=piu(-.1);$('#piu').onclick=piu(.1);
$('#copia').onclick=async()=>{const t='Io Ti Vedo prova '+VERSIONE+' · '+(io?.n||'')+'\n'+navigator.userAgent+'\nschermo '+innerWidth+'×'+innerHeight+' densità '+devicePixelRatio+' testo ×'+testoVero.toFixed(2)+' scala '+scala.toFixed(2)+(comeApp()?' · app':' · browser')+'\n'+Object.values(gente).map(g=>`${g.n} ${g.num||'?'}: ${g.pr?'accettato':'non ha risposto'}, ${inLinea(g.k)?'in linea':'non in linea'}${tolti().includes(g.k)?', tolto':''}`).concat(Object.values(chiede).map(g=>g.n+' '+(g.num||'?')+': aspetta che tu accetti')).join('\n')+'\n'+$('#registro').textContent;try{await navigator.clipboard.writeText(t);$('#copia').textContent='Copiato'}catch{getSelection().selectAllChildren($('#registro'));$('#copia').textContent='Testo selezionato: copialo a mano'}};
/* ---------- identità e numero ----------
   Niente gruppi e niente parole segrete nel link: ognuno ha un numero, come in ICQ.
   Il numero si ricava dalla chiave con un calcolo lento, e dal numero si ricava, altrettanto lentamente, dove sta la scheda e come aprirla:
   chi non conosce il numero non trova la scheda, e fabbricare una chiave con il numero di un altro costa molto. */
const PASSA=location.hash.match(/^#passa=([0-9a-f]{64})$/)?.[1];if(location.hash)history.replaceState(0,'',location.pathname+location.search);
const lento=async(x,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:T('io ti vedo'),iterations:1e6},await crypto.subtle.importKey('raw',T(x),'PBKDF2',false,['deriveBits']),n*8));
const numeroDi=async k=>String(100000000+Number(BigInt('0x'+hex(await lento('numero '+k,8)))%900000000n)).replace(/(...)(...)(...)/,'$1-$2-$3');
const indirizzo=async num=>{const b=await lento('scheda '+num,48);return{t:hex(b.slice(0,16)),q:hex(b.slice(16))}};
const segno=pr=>hex(sha256(T('itv presenza '+pr))).slice(0,32); // il battito si trova e si legge solo con la chiave data ai contatti accettati
// Per ogni relay: la data della busta accettata (su) o della ricevuta (ric). Le versioni vecchie tenevano meno informazioni.
const normale=(q,vecchio)=>{if(q.da)q.ric=q.ric===1?Object.fromEntries(RELAY.map(x=>[x[0],1])):q.ric||{};else if(!q.su||Array.isArray(q.su)){q.su=Object.fromEntries((q.su||[]).map(n=>[n,q.dep||q.o]));delete q.dep}
  // Fino alla 029 su era la data dell'accettazione. La busta non e' piu' vecchia del messaggio: si parte da li', al peggio si rinnova una volta in piu'.
  if(!q.da&&!q.letto&&vecchio)for(const n in q.su)q.su[n]=Math.min(q.su[n],q.o);delete q.amb;return q};
const leggiMsg=()=>(mem('msg')||[]).map(q=>normale(q,!mem('schema')));
// Dalla 029 alla 032 c'erano piu' gruppi, ognuno col suo archivio: si riuniscono una volta sola. Gli archivi vecchi restano dove sono.
if(!mem('unito')){const p=mem('prima')||mem('rete');let ge=mem('gente')||{},ms=leggiMsg(),ok=true;
  for(const x of new Set([mem('rete'),mem('altra'),...(mem('reti')||[])]))if(x&&x!==p){const f='_'+hex(sha256(T('openicq stanza '+x))).slice(0,8);
    for(const g of Object.values(mem('gente'+f)||{}))if(!(ge[g.k]?.d>=g.d))ge[g.k]=g;for(const q of mem('msg'+f)||[])if(!ms.some(z=>z.id===q.id))ms.push(normale(q,!mem('schema'+f)))}
  for(const g of Object.values(ge)){delete g.e;delete g.p;delete g.a}
  ok=mem('gente',ge)&&mem('msg',ms)&&mem('schema',2);if(ok)mem('unito',1)}
const fatto=x=>Object.keys(x).length>0;
// Una ricevuta va lasciata su ogni relay, ma dopo 7 giorni basta quella gia' accettata.
const daConfermare=(q,n)=>!fatto(q.ric)&&(!n||!q.ric[n])||Date.now()-q.r<7*GIORNO*1000&&(n?!q.ric[n]:RELAY.some(x=>!q.ric[x[0]]));
let io=mem('io'),gente=mem('gente')||{},msg=leggiMsg(),aperto=null,cerco=mem('cerco')||{},chiede=mem('chiede')||{},gruppi=mem('gruppi')||{},posta=mem('posta')||{},conf=mem('conf')||{}; // cerco: numeri da trovare. chiede: chi vuole aggiungermi
// Si alleggerisce solo la cronologia conclusa: mai un messaggio da consegnare, da leggere o da confermare.
const salva=()=>{const da=msg.length-300;if(da>0)msg=msg.filter((q,i)=>i>=da||(q.da?daConfermare(q)||!q.v:!q.letto));return mem('gente',gente)&mem('msg',msg)&mem('cerco',cerco)&mem('chiede',chiede)&mem('gruppi',gruppi)&mem('posta',posta)&mem('conf',conf)};
/* ---------- Tor e relay ---------- */
const db=(modo,f)=>new Promise((ok,no)=>{const q=indexedDB.open('oicq13',1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onerror=()=>no(q.error);q.onsuccess=()=>{const t=q.result.transaction('x',modo),r=f(t.objectStore('x'));t.oncomplete=()=>{q.result.close();ok(r.result)};t.onabort=()=>no(t.error)}});
let fase='',inizio=0;const di=t=>{if(!fase)inizio=Date.now();fase=t;stato()};
function stato(){const su=canali.filter(c=>c.pronto).length;$('#stato').textContent=pieno?'Memoria del telefono piena: libera spazio':su?`Sei collegato`:cercando&&fase?'Provo altri relay… '+durata(Math.round((Date.now()-inizio)/1000)):fase?fase+' '+durata(Math.round((Date.now()-inizio)/1000)):'';$('#stato').dataset.su=su?1:'';$('#umore').classList.toggle('cerca',!su)}
// Primo ingresso: circa un minuto di scarico che si perde se si esce. Va detto in grande.
let uscito=false,inizioPrima=0,via=0;try{uscito=!!sessionStorage.getItem('oicq15_uscito');sessionStorage.removeItem('oicq15_uscito')}catch{}
function prima(){const v=!!io&&!fermo&&!mem('collegato');$('#prima').hidden=!v;if(!v)return;inizioPrima||=Date.now();const s=Math.round((Date.now()-inizioPrima)/1000);
  $('#primaCerca').hidden=!cercando&&s<(+Q0.get('solidopo')||60);$('#primaCerca').disabled=cercando;$('#primaCerca').textContent=cercando?$('#provaRelay').textContent:'Prova altri relay adesso';
  $('#primaTesto').textContent=cercando&&s>30?'I relay di partenza non rispondono. Provo altre strade: resta su questa pagina.':uscito?'Sei uscito e il collegamento è ripartito da capo. Stavolta resta qui.':'Ti sto collegando per la prima volta. Non uscire da questa pagina e non spegnere lo schermo.';
  $('#primaTempo').textContent=s<90?`Di solito basta un minuto · ${durata(s)}`:`Ci vuole un po’ di più, resta ancora qui · ${durata(s)}`;$('#primaBarra').style.width=Math.min(95,s/75*90)+'%'}
// Android taglia il collegamento a chi esce, e l'ingresso interrotto puo' restare appeso per minuti: al ritorno si riparte puliti.
document.addEventListener('visibilitychange',()=>{if(!io||fermo||mem('collegato'))return;if(document.hidden)via=Date.now();else if(via&&Date.now()-via>3000){nota('uscito durante il primo ingresso, ricomincio');try{sessionStorage.setItem('oicq15_uscito','1')}catch{}location.reload()}});
setInterval(()=>{stato();prima()},1000);
let tor_=null;
const tor=()=>tor_??=(async()=>{const t=performance.now();di('Entro in Tor…');const w=await import(new URL('tor/webtor_wasm.js',location.href).href);await w.default();
  let seme;try{seme=await db('readonly',s=>s.get('seme'));const d=seme&&w.describeDirectory(seme);if(d&&(Date.now()>+new Date(d.validUntil)||d.timePeriodAt(Date.now())!==d.timePeriod))seme=undefined}catch{seme=undefined}
  let mb=0;const c=await w.WebtorClient.create({directorySeed:seme,connectionTimeoutMs:600000,onLog:(m,l)=>{if((l==='warn'||l==='error')&&!/HSDir/.test(m))nota('Tor '+l+': '+String(m).slice(0,140))},onDirectoryChange:x=>{mb=x.length/1e6;db('readwrite',s=>s.put(x,'seme')).catch(()=>{})}});
  nota(`entrato in Tor in ${sec(performance.now()-t)} · ${mb?`elenco scaricato, ${mb.toFixed(1)} MB`:'elenco già in memoria'}`);di('Cerco i relay…');return c})().catch(e=>{tor_=null;throw e});
// Dopo una lunga pausa il telefono puo' lasciare un client Tor che sembra vivo ma non porta piu' niente: dopo tre guasti di fila lo si rifa' da capo.
let guasti=0,perche='';async function rifaiTor(){if(inChiamata())return;const v=tor_;tor_=null;guasti=0;nota('client Tor bloccato, lo riavvio');try{const c=await v;c?.close?.().catch(()=>{})}catch{}}
const breve=e=>/HTTP 404/.test(e)?'relay spento':/1006|Snowflake|Network/i.test(e)?'ingresso Tor non raggiungibile':/tim(ed|e) ?out|scaduto/i.test(e)?'nessuna risposta':e.slice(0,60);
// Chi rifiuta una copia vera resta buono per i messaggi, e le copie gli si riprovano dopo una settimana. (Prima era un elenco di nomi: si converte.)
{const v=mem('relayNoCopie');if(Array.isArray(v))mem('relayNoCopie',Object.fromEntries(v.map(n=>[n,Date.now()])))}
const passeggero=m=>!m||/nessuna conferma|collegamento perso|non collegato|replaced|duplicate|rate|created_at|early|late/i.test(m); // non e' un no definitivo
const noCopie=()=>mem('relayNoCopie')||{},senzaCopie=n=>Date.now()-(noCopie()[n]||0)<7*GIORNO*1000;
class Canale{ // un collegamento stabile per relay: riceve in tempo reale e conferma le spedizioni
  constructor(n,u){this.n=n;this.u=u;this.ok=new Map();this.pronto=false;this.mai=true;this.inCorso=false;this.ancora=false;this.attese=new Map()}
  async vivi(){for(let att=4000;!fermo;att=Math.min(att*2,this.mai&&canali.some(c=>c.pronto)?600000:30000)){
    try{const c=await tor(),t=performance.now();this.w=await c.connectWebSocket(this.u,{timeoutMs:60000});
      this.pagine={};this.letti=new Set();this.sentito=Date.now();const rotto=new Promise((_,no)=>this.rompi=no);rotto.catch(()=>{});
      await this.chiedi('q',{kinds:[KIND],'#t':[io.c],limit:300}); // la mia casella
      this.segue={};this.segui();
      for(;;){const x=await Promise.race([this.w.receive(),rotto]);this.sentito=Date.now();if(fermo){this.pronto=false;this.w.close().catch(()=>{});return}if(!x)throw Error('collegamento chiuso');if(x.type!=='text')continue;let j;try{j=JSON.parse(x.text)}catch{continue}
        if(j[0]==='EVENT'&&j[2]?.kind===COPIA)copiaArriva(j[2],this);
        else if(j[0]==='EVENT'&&j[2]){const g=this.pagine[j[1]];if(g&&!this.letti.has(j[2].id)){this.letti.add(j[2].id);g.nuovi++;g.old=Math.min(g.old,j[2].created_at)}arriva(j[2],this.n)}
        else if(j[0]==='OK'){this.ok.get(j[1])?.([j[2],j[3]]);this.ok.delete(j[1])}
        else if(j[0]==='CLOSED'&&j[1]==='p')nota(`relay ${this.n}: presenza rifiutata, ${j[2]}`);
        else if(j[0]==='NOTICE')nota(`relay ${this.n} avverte: ${String(j[1]).slice(0,120)}`);
        else if(j[0]==='CLOSED'&&j[1]!=='q')nota(`relay ${this.n}: lettura ${j[1]} rifiutata, ${j[2]}`);
        else if(j[0]==='CLOSED')throw Error('lettura rifiutata: '+j[2]);
        else if(j[0]==='EOSE'&&j[1]==='q'){att=4000;guasti=0;perche='';this.pronto=true;this.mai=false;if(!mem('collegato')){mem('collegato',1);striscia();prima()}reggi();nota(`relay ${this.n}: collegato in ${sec(performance.now()-t)}`);mem('relayOk',{...(mem('relayOk')||{}),[this.n]:Date.now()});if(io?.cassa&&!mem('copiaI'))fotografa(true);stato();disegna();batti();this.svuota();this.altre('q');this.conta=null;this.copie()}
        else if(j[0]==='EOSE'){if(j[1]==='p'){chiediBattito=1;batti()}if(j[1]==='c')this.copieFine();else this.altre(j[1])}}}
    catch(e){nota(`relay ${this.n}: ${this.pronto?'':'ERRORE '}${/HTTP 404/.test(errore(e))?'non pubblicato nella rete Tor, spento o irraggiungibile':errore(e)}`);if(!canali.some(c=>c!==this&&c.pronto)){if(!/HTTP 404/.test(errore(e))||!perche)perche=breve(errore(e));fase='';di(`Non collegato (${perche}), riprovo…`);if(!this.pronto&&tor_&&!/HTTP 404/.test(errore(e))&&++guasti>=3)rifaiTor()}}
    this.pronto=false;for(const f of this.ok.values())f([false,'collegamento perso']);this.ok.clear();this.w?.close?.().catch(()=>{});stato();await Promise.race([dorme(att),new Promise(r=>this.sveglia=r)])}}
  // Ascolta la presenza dei contatti che mi hanno accettato e le schede dei numeri che sto cercando.
  segui(){if(!this.w||!this.segue)return;
    if(io.cassa){const pk=chiavi(io.cassa).pk,f=pk;if(this.segue.k!==f){this.segue.k=f;this.w.send(JSON.stringify(['REQ','k',{kinds:[COPIA],authors:[pk],since:Math.floor(Math.max(mem('copiaV')||0,mem('sedeV')||0)/1000)}])).catch(()=>{})}}
    for(const[id,k,tt]of[['p',VIVO,Object.values(gente).filter(g=>g.pr).map(g=>segno(g.pr))],['s',KIND,Object.values(cerco).map(v=>v.t).filter(Boolean)],['v',VIVO,citta?[segnoV(citta.l)]:[]],['a',KIND,Object.values(vociA).map(v=>v.T)]]){const f=tt.sort().join();if((this.segue[id]||'')===f)continue;this.segue[id]=f;
      this.w.send(JSON.stringify(f?['REQ',id,{kinds:[k],'#t':tt,...(id==='a'?{limit:500}:id!=='s'?{since:Math.floor(Date.now()/1000)-60}:{limit:100})}]:['CLOSE',id])).catch(()=>{})}}
  // Una volta al giorno si guarda se le copie, la mia e quelle degli amici, sono ancora sul relay. Quelle sparite si rimettono.
  copie(){if(senzaCopie(this.n)||!this.pronto||this.conta||Date.now()-(mem('copieT_'+this.n)||0)<72e6)return;const a=custoditi();if(!a.length)return;this.conta={};this.w.send(JSON.stringify(['REQ','c',{kinds:[COPIA],authors:a,limit:500}])).catch(()=>{this.conta=null})}
  copieFine(){const x=this.conta;this.conta=null;if(!x)return;mem('copiaSu_'+this.n,x);mem('copieT_'+this.n,Date.now());this.w.send(JSON.stringify(['CLOSE','c'])).catch(()=>{});mostraCassa();this.svuota()}
  chiedi(id,f){this.pagine[id]={f,nuovi:0,old:Infinity,giro:0};return this.w.send(JSON.stringify(['REQ',id,f]))}
  // Un relay restituisce al massimo un certo numero di buste: si torna indietro finche' ne escono di nuove.
  altre(id){const g=this.pagine[id];if(!g)return;const base=id[0],vecchia=base+'_';if(id===vecchia)this.w.send(JSON.stringify(['CLOSE',id])).catch(()=>{});delete this.pagine[id];
    if(!g.nuovi||g.giro>40)return;this.chiedi(vecchia,{...g.f,until:g.old}).catch(()=>{});this.pagine[vecchia].giro=g.giro+1}
  // Dopo il letargo un collegamento puo' sembrare vivo e non portare piu' niente: gli si fa una domanda, e se tace lo si rifa'.
  polso(svelto){if(!this.pronto||this.sonda||!svelto&&Date.now()-this.sentito<20000)return;const t=Date.now();this.w.send(JSON.stringify(['REQ','b',{ids:['0'.repeat(64)],limit:1}])).catch(e=>this.rompi(e));
    this.sonda=setTimeout(()=>{this.sonda=0;if(this.sentito>=t||!this.pronto)return;if(Date.now()-t>40000)return this.polso();guasti=2;this.rompi(Error('collegamento muto, lo rifaccio'))},svelto?10000:25000)}
  manda(ev){if(!this.pronto)return Promise.resolve([false,'non collegato']);return new Promise(ok=>{const fine=x=>{clearTimeout(t);if(this.ok.get(ev.id)===fine)this.ok.delete(ev.id);ok(x)},t=setTimeout(()=>fine([false,'nessuna conferma']),60000);this.ok.set(ev.id,fine);
    Promise.resolve(this.w.send(JSON.stringify(['EVENT',ev]))).catch(e=>fine([false,errore(e)]))})}
  // Ogni relay ha la sua coda: uno lento o arrivato tardi non ferma gli altri e riceve anche cio' che si era perso.
  // Chi viene rifiutato aspetta da solo, sempre piu' a lungo: 8 s, 16 s... fino a 10 minuti. Gli altri passano.
  async svuota(){if(!this.pronto||fermo)return;if(this.inCorso){this.ancora=true;return}this.inCorso=true;clearTimeout(this.timer);const A=this.attese;
    try{do{this.ancora=false;for(const l of lavori(this.n)){if(!this.pronto||fermo)return;const a=A.get(l.id);if(!l.serve()||a&&Date.now()<a.dopo)continue;
        const ev=await l.ev();if(!ev)continue;if(!this.pronto||fermo)return;const[ok,motivo]=await this.manda(ev);if(fermo)return;if(ok){A.delete(l.id);l.fatto(ev);if(l.che==='vocale'&&this.ancora)break;continue}if(!this.pronto)return;
        const ms=Math.min(600000,a?a.ms*2:8000);A.set(l.id,{ms,dopo:Date.now()+ms,motivo});if(a?.motivo!==motivo)nota(`${l.che}: ${this.n} non accetta, ${motivo}`);if(l.che==='copia'&&!passeggero(motivo)){mem('relayNoCopie',{...noCopie(),[this.n]:Date.now()});nota(`relay ${this.n}: non tiene le copie, resta per i messaggi`);break}if(motivo==='nessuna conferma')break}}while(this.ancora)}
    finally{this.inCorso=false;if(this.pronto&&!fermo&&A.size){const vivi=new Set(lavori(this.n).map(l=>l.id));for(const id of A.keys())if(!vivi.has(id))A.delete(id);
      if(A.size)this.timer=setTimeout(()=>this.svuota(),Math.max(50,Math.min(...[...A.values()].map(a=>a.dopo))-Date.now()))}}}}
const canali=RELAY.map(r=>new Canale(...r));
const busta=(dest,testo,chiave,sk,dura=7*GIORNO)=>{const t=Math.floor(Date.now()/1000);return finalizeEvent({kind:KIND,created_at:t,tags:[['t',dest],['expiration',String(t+dura)]],content:nip44.encrypt(testo,chiave)},sk)};
const perLui=(g,interno,dura)=>{const e=generateSecretKey();return busta(g.c,JSON.stringify(interno),nip44.getConversationKey(e,g.k),e,dura)}; // chiave esterna usa e getta: il relay non vede chi scrive
/* ---------- arrivi ---------- */
const visti=new Set(mem('visti')||[]);const visto=id=>{visti.add(id);mem('visti',[...visti].slice(-1500))};
function arriva(ev,via){if(!ev||visti.has(ev.id)&&ev.tags.some(t=>t[1]===io.c))return;if(!verifyEvent(ev))return;
  const tag=ev.tags.find(t=>t[0]==='t')?.[1];
  if(ev.kind===VIVO&&arrivaVicino(ev,tag))return;
  if(ev.kind===VIVO){const g=gente[ev.pubkey];if(!g?.pr||tag!==segno(g.pr)||Math.abs(Date.now()/1000-ev.created_at)>300)return;let s;try{s=JSON.parse(nip44.decrypt(ev.content,daHex(g.pr)))}catch{return}
    versioneAmico(s.w);if(s.r&&Math.abs(Date.now()/1000-ev.created_at)<60)setTimeout(batti,200); // si e' messo in ascolto adesso
    const v=vivi[g.k];if(v&&(v.c>ev.created_at||v.c===ev.created_at&&v.s===s.s))return;const nuovo=!inLinea(g.k);
    vivi[g.k]={t:s.s==='via'?0:Date.now(),c:ev.created_at,s:UMORI[s.s]?s.s:'si',w:s.w};if(nuovo&&s.s!=='via'){batti();suono('entra')}disegna();return}
  const num=Object.keys(cerco).find(n=>cerco[n].t===tag);if(num){let s;try{s=JSON.parse(nip44.decrypt(ev.content,daHex(cerco[num].q)))}catch{return}if(s.k===ev.pubkey&&s.k!==io.k&&buona(s))trovato(num,s,ev.created_at);return}
  if(ev.kind===KIND&&tag!==io.c){const v=etichettaV(tag);if(v)pezzoArriva(ev,v)}
  if(tag!==io.c)return;
  let x;try{x=JSON.parse(nip44.decrypt(ev.content,nip44.getConversationKey(daHex(io.s),ev.pubkey)))}catch{return}
  if(!x||!verifyEvent(x))return;
  if(x.kind>=23&&x.kind<=28){if(x.pubkey===io.k)return visto(ev.id);if(!arrivaG(x,via)){attesa.push([ev,via]);if(attesa.length>300)attesa.shift();return}if(!salva()){nota('memoria piena: posta di gruppo non salvata, resta sul relay');gruppi=mem('gruppi')||{};msg=leggiMsg();posta=mem('posta')||{};conf=mem('conf')||{};stato();return}visto(ev.id);disegna();spedisciTutto();return}
  if(x.kind===29){const k=x.pubkey,g=gente[k];if(k===io.k||(mem('no')||[]).includes(k))return visto(ev.id);if(!g){attesa.push([ev,via]);if(attesa.length>300)attesa.shift();return}return bigliettoV(x,g,ev,via)}
  if(!x.tags.some(t=>t[0]==='p'&&t[1]===io.k))return;const di=x.pubkey,g=gente[di];if((mem('no')||[]).includes(di))return visto(ev.id);
  if(x.kind===16||x.kind===17){let s;try{s=JSON.parse(x.content)}catch{return visto(ev.id)}if(s.k!==di||!buona(s)||!H(s.pr))return visto(ev.id);scheda(s,x.kind===16,x.created_at);visto(ev.id);return}
  if(x.kind===19){visto(ev.id);let o;try{o=JSON.parse(x.content)}catch{return}if(g&&H(o.cp)&&custodie[di]!==o.cp&&(custodie[di]||Object.keys(custodie).length<10)){custodie[di]=o.cp;mem('custodie',custodie);nota('custodisco la copia cifrata di '+g.n);RELAY.forEach(z=>mem('copieT_'+z[0],null));canali.forEach(c=>c.copie())}return}
  if(x.kind===20){visto(ev.id);let o;try{o=JSON.parse(x.content)}catch{return}if(g&&Array.isArray(o.rel)){const l=o.rel.slice(0,5).map(pulito).filter(Boolean),v=mem('relayAmici')||[],n=[...new Set([...l,...v])].slice(0,20);if(l.some(u=>!v.includes(u))){mem('relayAmici',n);setTimeout(cercaRelay,3000)}}return}
  if(x.kind===21){visto(ev.id);if(g&&!tolti().includes(di))segnaleCall(g,x);return}
  if(x.kind===18){visto(ev.id);if(g&&!tolti().includes(di))lab(g,x);return}
  if(x.kind!==14&&x.kind!==15)return visto(ev.id);
  if(!g){attesa.push([ev,via]);if(attesa.length>300)attesa.shift();return} // non ancora accettato: resta sul relay e si legge dopo
  if(x.kind===15){const y=msg.find(q=>q.id===x.content&&q.con===di&&!q.da);if(y&&!y.letto){y.letto=Date.now();if(y.vp){testiV.delete(y.id);for(let i=0;i<y.voce.n;i++)buste.delete('v'+y.id+i)}if(!salva()){delete y.letto;stato();return}nota(`CONSEGNATO a ${g.n} · ${durata(Math.round((y.letto-y.o)/1000))} dopo l’invio`);disegna()}return visto(ev.id)}
  const gia=msg.find(q=>q.id===x.id);if(gia){if(gia.da){gia.ric={};buste.delete('r'+gia.id);if(!salva())return}visto(ev.id);spedisciTutto();return} // rispedito: la conferma si era persa
  const ms=+x.tags.find(t=>t[0]==='ms')?.[1],o=ms>0&&ms<9e12?ms:x.created_at*1000,gr=x.tags.find(t=>t[0]==='g')?.[1],q={id:x.id,con:di,t:x.content.slice(0,2000),o,r:Date.now(),...(gr?{g:gr}:{}),da:1,via,ric:{}};
  msg.push(q);if(!salva()){msg=msg.filter(z=>z!==q);nota('memoria piena: messaggio non salvato, resta sul relay');stato();return}
  visto(ev.id);torna(di);suono('arrivo'); // prima salvato, poi segnato come visto, poi confermato
  nota(`MESSAGGIO RICEVUTO da ${g.n} via ${via} · ${sec(performance.now())} dopo l’apertura · ${durata(Math.max(0,Math.round((Date.now()-o)/1000)))} dopo l’invio`);disegna();
  spedisciTutto()}
const attesa=[],buona=s=>H(s.k)&&typeof s.n==='string'&&s.n.trim()&&/^[0-9a-f]{32}$/.test(s.c),tolti=()=>mem('tolti')||[],torna=k=>{if(tolti().includes(k))mem('tolti',tolti().filter(x=>x!==k))};
/* ---------- amici ----------
   Chi aggiunge manda la propria scheda (16). Chi accetta risponde con la sua (17). Nella scheda c'e' la chiave per vedere la presenza: solo gli accettati ce l'hanno.
   I contatti nati nei gruppi la chiedono allo stesso modo, e siccome si conoscono gia' la risposta parte da sola. */
const cambiato=()=>{salva();canali.forEach(c=>c.segui());disegna();spedisciTutto()};
function accogli(s,altro){gente[s.k]={...gente[s.k],k:s.k,n:s.n.trim().slice(0,30),c:s.c,...(s.pr?{pr:s.pr}:{}),...altro};torna(s.k);mem('no',(mem('no')||[]).filter(k=>k!==s.k));delete chiede[s.k]}
function scheda(s,vuole,d){const g=gente[s.k];
  if(g&&!tolti().includes(s.k)){if(!(g.d>d)){const primo=!g.pr;accogli(s,{d});if(primo&&g.nuovo){nota(s.n+' ti ha accettato');suono('entra')}}if(vuole){gente[s.k].risp={};buste.delete('17'+s.k)}cambiato();batti();return}
  if(!vuole||Object.keys(chiede).length>=50&&!chiede[s.k])return;chiede[s.k]={k:s.k,n:s.n.trim().slice(0,30),c:s.c,pr:s.pr,d};salva();suono('arrivo');nota(s.n+' vuole aggiungerti');disegna();$('#gente').parentElement.scrollTop=0; // la richiesta sta in cima: deve vedersi
  
  numeroDi(s.k).then(n=>{const r=chiede[s.k];if(!r||fermo)return;r.num=n;if(cerco[n]){delete cerco[n];accetta(s.k)}else{salva();disegna()}}).catch(e=>nota(errore(e)))}
function accetta(k){const r=chiede[k];if(!r)return;accogli(r,{num:r.num,d:r.d,risp:{}});nota('accettato: '+r.n);cambiato();batti()}
function rifiuta(k){mem('no',[...new Set([...(mem('no')||[]),k])].slice(-300));delete chiede[k];salva();disegna()}
// La scheda deve venire da una chiave che da' davvero quel numero. Se ce ne sono due diverse, qualcuno sta imbrogliando e non si aggiunge nessuno.
const prove={};async function trovato(num,s,d){const p=prove[num]??={};if(p[s.k]){if(d>p[s.k].d)p[s.k]={s,d};return}p[s.k]={s,d};let n;try{n=await numeroDi(s.k)}catch(e){nota(errore(e))}if(n!==num){delete p[s.k];return}p[s.k].ok=1;await dorme(1500);
  const v=cerco[num],l=Object.values(p).filter(x=>x.ok||x.s.k===s.k);if(!v||fermo)return;if(l.length>1){v.doppio=1;salva();disegna();nota('due chiavi per il numero '+num+': non aggiungo');return}
  delete cerco[num];delete prove[num];const c=l[0];accogli(c.s,{num,d:0,nuovo:1});nota('trovato '+num+': '+c.s.n);cambiato()}
async function aggiungi(testo){const c=testo.match(/(?:^|\D)(\d{3})[-. ]?(\d{3})[-. ]?(\d{3})(?!\d)/);if(!c)return'Il numero ha 9 cifre, per esempio 123-456-789.';const num=c.slice(1).join('-');if(num===io.num)return'Questo è il tuo numero: serve quello del tuo amico.';
  const g=Object.values(gente).find(g=>g.num===num);if(g){torna(g.k);disegna();return g.n+' è già fra i tuoi contatti.'}const r=Object.values(chiede).find(r=>r.num===num);if(r){accetta(r.k);return''}
  if(!cerco[num]){cerco[num]={};salva();disegna();nota('cerco '+num);try{const i=await indirizzo(num);if(cerco[num])Object.assign(cerco[num],i)}catch(e){delete cerco[num];disegna();return errore(e)}cambiato()}return''}
// I calcoli lenti si fanno una volta e si conservano.
async function prepara(){try{if(!io.pr||!io.num||!io.ind){io.pr=hex(sha256(T('itv chiave presenza '+io.s)));io.num=await numeroDi(io.k);io.ind=await indirizzo(io.num);mem('io',io)}ultima='';mostraMe();disegna();cambiato();batti();
    for(const n in cerco)if(!cerco[n].t){const i=await indirizzo(n);if(cerco[n]){Object.assign(cerco[n],i);cambiato()}}
    for(const g of Object.values(gente))if(!g.num){const n=await numeroDi(g.k);if(gente[g.k]){gente[g.k].num=n;salva();disegna()}}}catch(e){nota('numero: '+errore(e))}}
/* ---------- invio ---------- */
// Sul relay una copia dura 7 giorni: finche' non risulta consegnata, chi scrive la rinnova alla prima apertura dopo 5.
const RINNOVO=(+Q0.get('rinnovo')||5*GIORNO)*1000,copia=q=>Math.max(0,...Object.values(q.su));
const interno=y=>finalizeEvent({kind:14,created_at:Math.floor(y.o/1000),tags:[['p',y.con],['ms',String(y.o)],...(y.g?[['g',y.g]]:[])],content:y.t},daHex(io.s)); // stesso contenuto, stesso id: chi lo ha gia' non lo vede doppio
// La stessa busta per tutti i relay: chi riceve da due la riconosce come una sola.
const buste=new Map(),imbusta=(id,crea)=>{const b=buste.get(id);if(b&&Date.now()-b.created_at*1000<RINNOVO)return b;const ev=crea();buste.set(id,ev);return ev}; // su[n] e' la data della busta, non dell'accettazione: la scadenza corre da li'
// Cio' che manca su un relay, riletto dalla memoria a ogni giro.
const mia=(g,kind)=>finalizeEvent({kind,created_at:Math.floor(Date.now()/1000),tags:[['p',g.k]],content:JSON.stringify({n:io.n,k:io.k,c:io.c,pr:io.pr})},daHex(io.s));
// Finche' un contatto non risponde lo si richiama a ogni apertura e poi ogni ora: la sua versione vecchia puo' aver letto la richiesta senza capirla.
const APERTO=Date.now(),RICHIEDI=(+Q0.get('richiedi')||3600)*1000;
function lavori(n){const l=[],k='numero_'+n,pubblica=()=>Math.abs(Date.now()-(mem(k)||0))>GIORNO*1000;if(!io.ind)return l;
  if(pubblica())l.push({id:'scheda',che:'numero',serve:pubblica,ev:()=>imbusta('scheda'+Math.floor(Date.now()/864e5),()=>busta(io.ind.t,JSON.stringify({n:io.n,k:io.k,c:io.c}),daHex(io.ind.q),daHex(io.s))),fatto(){mem(k,Date.now());nota('il tuo numero è pubblicato su '+n)}});
  for(const{k}of Object.values(gente)){const G=()=>gente[k],vuole=()=>G()&&!G().pr&&!(Date.now()-(G().chi?.[n]||0)<(APERTO-(G().chi?.[n]||0)>60000&&Date.now()-APERTO<600000?60000:RICHIEDI)),deve=()=>G()?.risp&&!G().risp[n];
    if(vuole())l.push({id:'16'+k,che:'richiesta',serve:vuole,ev:()=>perLui(G(),mia(G(),16),GIORNO),fatto(ev){(G().chi??={})[n]=ev.created_at*1000;salva();nota('richiesta mandata a '+G().n)}});
    if(deve())l.push({id:'17'+k,che:'risposta',serve:deve,ev:()=>imbusta('17'+k,()=>perLui(G(),mia(G(),17))),fatto(){if(G().risp)G().risp[n]=Date.now();salva()}})}
  for(const y of msg){const g=gente[y.con];if(!g)continue;
    if(!y.da){const serve=()=>!y.letto&&!(y.vp&&!interoV(y))&&!(Date.now()-(y.su[n]||0)<RINNOVO);if(serve())l.push({id:'m'+y.id,che:'messaggio',serve,ev:()=>imbusta(y.id,()=>perLui(g,y.voce?biglietto(y):interno(y))),fatto(ev){const prima=!fatto(y.su),rinnovo=y.su[n];y.su[n]=ev.created_at*1000;salva();nota(prima?`copia accettata da ${n} dopo ${sec(Date.now()-y.o)}`:rinnovo?'messaggio non ancora consegnato, copia rinnovata su '+n:'altra copia su '+n);disegna()}})}
    else{const serve=()=>daConfermare(y,n);if(serve())l.push({id:'r'+y.id,che:'conferma',serve,ev:()=>imbusta('r'+y.id,()=>perLui(g,finalizeEvent({kind:15,created_at:Math.floor(Date.now()/1000),tags:[['p',g.k],...(y.g?[['g',y.g]]:[])],content:y.id},daHex(io.s)))),fatto(){y.ric[n]=Date.now();salva()}})}}
  lavoriG(n,l);lavoriV(n,l);
  // Copie: la mia va su ogni relay, quelle degli amici dove mancano. Agli amici si dice quale custodire.
  if(io.cassa){const cp=chiavi(io.cassa).pk;for(const{k}of Object.values(gente)){const G=()=>gente[k],serve=()=>G()?.pr&&!(G().cus?.pk===cp&&Date.now()-(G().cus[n]||0)<3*GIORNO*1000);
      if(serve()&&mem('copiaV'))l.push({id:'19'+k,che:'custodia',serve,ev:()=>perLui(G(),finalizeEvent({kind:19,created_at:Math.floor(Date.now()/1000),tags:[['p',k]],content:JSON.stringify({cp})},daHex(io.s)),3*GIORNO),fatto(){const g=G();if(g.cus?.pk!==cp)g.cus={pk:cp};g.cus[n]=Date.now();salva()}})}}
  // I relay buoni si dicono agli amici: stando sugli stessi, una busta ha piu' strade per arrivare.
  const agg=RELAY.slice(BASE.length).map(x=>x[1]),rel=[...agg.filter(u=>!COMUNI.includes(u)).slice(0,3),...agg.filter(u=>COMUNI.includes(u))].slice(0,5);if(rel.length){const h=impronta(rel);for(const{k}of Object.values(gente)){const G=()=>gente[k],serve=()=>G()?.pr&&!(G().rel?.h===h&&Date.now()-(G().rel[n]||0)<7*GIORNO*1000);
      if(serve())l.push({id:'20'+k+h,che:'elenco dei relay',serve,ev:()=>perLui(G(),finalizeEvent({kind:20,created_at:Math.floor(Date.now()/1000),tags:[['p',k]],content:JSON.stringify({rel})},daHex(io.s)),3*GIORNO),fatto(){const g=G();if(g.rel?.h!==h)g.rel={h};g.rel[n]=Date.now();salva()}})}}
  const mioPk=io.cassa&&chiavi(io.cassa).pk;if(!senzaCopie(n))for(const pk of custoditi()){if(pk!==mioPk&&!mem('copieT_'+n))continue;for(const[d,ev]of Object.entries(scorta[pk]||{})){const serve=()=>((mem('copiaSu_'+n)||{})[pk+d]||0)<ev.created_at&&scorta[pk]?.[d]===ev;
      if(serve())l.push({id:'c'+pk+d+ev.created_at,che:'copia',serve,ev:()=>ev,fatto(){mem('copiaSu_'+n,{...(mem('copiaSu_'+n)||{}),[pk+d]:ev.created_at});mostraCassa()}})}}
  return l}
function spedisciTutto(){if(fermo)return;for(const x of attesa.splice(0))if(!visti.has(x[0].id))arriva(...x);for(const c of canali)c.svuota()}
/* ---------- prova di voce e video su Tor ----------
   Solo misura: dati casuali grandi come voce e video, niente microfono e niente fotocamera. Chi accetta pubblica un indirizzo .onion usa e getta,
   lo manda firmato e cifrato con un segreto, e chi ha chiesto lo presenta su ogni flusso. Nessun ripiego sulla rete diretta. */
let prova=null,chiamata=null;const vecchi={};const inChiamata=()=>!!chiamata&&!chiamata.fine;const SEC=+Q0.get('labsec')||60,entro=(p,ms,che,tardi)=>new Promise((ok,no)=>{let via=false;const t=setTimeout(()=>{via=true;no(Error('tempo scaduto: '+che))},ms);(inChiamata()?chiamata:prova)?.stop.push(()=>{if(!via){via=true;clearTimeout(t);no(Error('annullata'))}});Promise.resolve(p).then(x=>{clearTimeout(t);if(via)tardi?.(x);else{via=true;ok(x)}},e=>{clearTimeout(t);if(!via){via=true;no(e)}})});
async function segnala(g,o,kind=18){const ev=perLui(g,finalizeEvent({kind,created_at:Math.floor(Date.now()/1000),tags:[['p',g.k]],content:JSON.stringify(o)},daHex(io.s)),300);const l=canali.filter(c=>c.pronto);if(!l.length)throw Error('non collegato');
  await Promise.any(l.map(async c=>{const[ok,m]=await c.manda(ev);if(!ok)throw Error(m)})).catch(()=>{throw Error('il relay non ha accettato la richiesta')})}
const chiudi=x=>x?.close?.()?.catch?.(()=>{}),labDi=t=>{$('#labTesto').textContent=t;nota('prova Tor: '+t.split('\n')[0])};
function labVista(){const b=$('#lab');if(b.hidden)return;const att=prova&&!prova.fine;$('#labFerma').hidden=!att;$('#labSi').hidden=$('#labNo').hidden=prova?.fase!=='chiesto';$('#labFerma').hidden||=prova?.fase==='chiesto';$('#labCopia').hidden=!prova?.fine||!prova.dati;
  const l=Object.values(gente).filter(g=>!tolti().includes(g.k)&&inLinea(g.k));$('#labChi').replaceChildren(...(att?[]:l.map(g=>{const e=nodo('button','Prova con '+g.n);e.onclick=()=>labChiedi(g);return e})));if(!prova)$('#labTesto').textContent=l.length?'Misura se la rete Tor regge voce e video fra due telefoni. Viaggiano solo dati finti: niente microfono, niente fotocamera. Dura circa tre minuti, e bisogna tenere aperta la pagina su tutti e due.':'Serve un amico in linea, con Open-ITV aperto.'}
const labApri=()=>{$('#diario').hidden=true;$('#lab').hidden=false;if(!history.state?.chat)history.pushState({chat:1},'');labVista()};
const nuova=(g,id,ruolo,fase)=>prova={g,id,ruolo,fase,stop:[],risorse:[],tempi:{},esiti:[],t0:performance.now()};
async function labChiedi(g){if(inChiamata()||prova&&!prova.fine)return;const p=nuova(g,hex(crypto.getRandomValues(new Uint8Array(16))),'chiama','attesa');labDi(`Aspetto che ${g.n} accetti…`);labVista();try{await segnala(g,{id:p.id,che:'invito'});await entro(new Promise(ok=>{p.risposta=ok;if(p.onion)ok()}),120000,g.n+' non ha risposto. Deve avere Open-ITV aperto e aggiornato');}catch(e){return labFine(p,e)}labCorri(p)}
function lab(g,x){if(Math.abs(Date.now()/1000-x.created_at)>150)return;let o;try{o=JSON.parse(x.content)}catch{return}if(!/^[0-9a-f]{32}$/.test(o.id))return;
  // La prova di rete ha finito il suo lavoro. Chi la chiede ha una versione vecchia: glielo si nega e si dice qui che cosa fare.
  if(o.che==='invito'&&!Q0.has('labsec')){vecchi[g.k]=1;disegna();nota(g.n+' ha una versione vecchia: ha chiesto la prova di rete');return void segnala(g,{id:o.id,che:'no'}).catch(()=>{})}
  if(o.che==='invito'){if(inChiamata()||prova&&!prova.fine)return void segnala(g,{id:o.id,che:'no',perche:'occupato'}).catch(()=>{});if(aperto)$('#indietro').click();nuova(g,o.id,'risponde','chiesto');suono('entra');setTimeout(()=>{labApri();labDi(`${g.n} ti chiede una prova della rete.\nTre minuti di dati finti: niente microfono, niente fotocamera. Tieni aperta questa pagina.`);labVista()},50);const p=prova;setTimeout(()=>{if(prova===p&&p.fase==='chiesto')labFine(p,Error('richiesta scaduta'))},110000);return}
  const p=prova;if(!p||p.fine&&o.che!=='esito'||p.id!==o.id||p.g.k!==g.k)return;
  if(o.che==='no')labFine(p,Error(o.perche==='occupato'?g.n+' sta già facendo una prova':g.n+' ha detto di no'),true);
  else if(o.che==='indirizzo'&&p.ruolo==='chiama'&&/^[a-z2-7]{56}\.onion$/.test(o.onion)&&/^[0-9a-f]{64}$/.test(o.segreto)){p.onion=o.onion;p.segreto=o.segreto;p.risposta?.()}
  else if(o.che==='esito'&&o.esito&&typeof o.esito==='object'){p.altro=o.esito;if(p.fine)labMostra(p);else if(o.esito.errore)labFine(p,Error('sull’altro telefono, '+String(o.esito.errore).slice(0,120)),true)}}
// Il primo messaggio di ogni flusso e' segreto + posto (0 voce, 1 video): chi non lo sa viene chiuso.
async function riconosci(f,p){let b=new Uint8Array();while(b.length<33){const x=await f.receive();if(!x)throw Error('flusso chiuso');const y=new Uint8Array(b.length+x.length);y.set(b);y.set(x,b.length);b=y}if(hex(b.slice(0,32))!==p.segreto||b[32]>1)return null;let resto=b.length>33?b.slice(33):null;
  return{posto:b[32],f:{receive:()=>{if(resto){const x=resto;resto=null;return Promise.resolve(x)}return f.receive()},sendBytes:x=>f.sendBytes(x),close:()=>f.close()}}}
async function flussi(p,n){const l=[],t=performance.now();
  if(p.ruolo==='chiama')for(let i=0;i<n;i++){const f=await entro(p.c.connectStream(p.onion,80),120000,'apertura del flusso',chiudi);p.risorse.push(f);const b=new Uint8Array(33);b.set(daHex(p.segreto));b[32]=i;await f.sendBytes(b);l[i]=f}
  else while(l.filter(Boolean).length<n){const f=await entro(p.hs.accept(),150000,'attesa del flusso',chiudi);if(!f)throw Error('indirizzo chiuso');p.risorse.push(f);const x=await entro(riconosci(f,p),30000,'riconoscimento').catch(()=>null);if(!x||x.posto>=n||l[x.posto]){chiudi(f);continue}l[x.posto]=x.f}
  p.tempi['flussi'+n]=Math.round(performance.now()-t);return l}
async function labCorri(p){p.fase='corre';labVista();try{p.c=await tor();
    if(p.ruolo==='risponde'){labDi('Preparo un indirizzo Tor usa e getta…');const t=performance.now();p.hs=await entro(p.c.publishOnionService(),240000,'pubblicazione dell’indirizzo',chiudi);p.tempi.pubblica=Math.round(performance.now()-t);p.risorse.push(p.hs);p.segreto=hex(crypto.getRandomValues(new Uint8Array(32)));await segnala(p.g,{id:p.id,che:'indirizzo',onion:p.hs.onionAddress,segreto:p.segreto});labDi(`Aspetto il collegamento di ${p.g.n}…`)}
    else labDi(`Mi collego a ${p.g.n} attraverso Tor…`);
    for(const n of[1,2]){const l=await flussi(p,n),fine=Date.now()+SEC*1000,che=n===1?'Prova 1 di 2, solo voce':'Prova 2 di 2, voce e video',ora_=()=>$('#labTesto').textContent=`${che}: ancora ${Math.max(0,Math.round((fine-Date.now())/1000))} secondi.\nResta qui e non spegnere lo schermo.`;nota('prova Tor: '+che);ora_();const o=setInterval(ora_,1000);try{const e=await sonda(l[0],l[1]||null,SEC);p.esiti.push(e);if(e.issue)throw Error('interrotta durante la prova '+n+': '+e.issue);if(e.hidden)throw Error('la pagina è finita in secondo piano: misura non valida')}finally{clearInterval(o)}}
    labFine(p)}catch(e){labFine(p,e)}}
function labFine(p,e,zitto){if(p.fine)return;p.fine=true;p.chiusa=Date.now();for(const f of p.stop.splice(0))f();for(const x of p.risorse.splice(0))chiudi(x);if(e)p.errore=errore(e);p.dati={versione:VERSIONE,quando:new Date().toISOString().slice(0,16),ruolo:p.ruolo,browser:navigator.userAgent.replace(/^Mozilla\/5.0 /,''),rete:navigator.connection?.type||navigator.connection?.effectiveType,tempi:p.tempi,errore:p.errore,esiti:p.esiti};
  if(!zitto)segnala(p.g,p.fase==='chiesto'||p.annullata&&!p.esiti.length?{id:p.id,che:'no'}:{id:p.id,che:'esito',esito:p.dati}).catch(()=>{});labMostra(p)}
const voceOk=v=>v.senzaEco>v.expected*.05?'Troppi pacchetti non tornano: non regge.':v.saltati>v.expected*.05?'Il telefono non riesce a spedire al ritmo della voce: non regge.':'';
function giudizio(p){const[a,b]=p.esiti,v=a?.lanes[0],w=b?.lanes[0],x=b?.lanes[1],r=[];if(v)r.push(`Voce: metà dei pacchetti torna in ${v.rtt50} ms, 95 su 100 entro ${v.rtt95} ms. ${v.rtt95===null?'Niente è tornato.':voceOk(v)?voceOk(v):v.rtt95<=800&&v.gapMax<=250?'Buona, come una telefonata.':v.rtt95<=2000?'Si parla, ma con ritardo.':'Troppo lenta per parlare: meglio il walkie-talkie.'}`);
  if(x)r.push(`Video: 95 immagini su 100 tornano entro ${x.rtt95} ms. ${x.entroLimitePct>=95&&x.gapMax<=1000&&!voceOk(w)&&w.rtt95-v.rtt95<=100?'Passa, senza disturbare la voce.':x.entroLimitePct>=95?'Passa, ma disturba la voce o va a scatti.':'Non regge a questa qualità.'}`);return r}
function labMostra(p){if(p!==prova)return;labDi([p.errore?'Prova non riuscita: '+p.errore+'.':'Prova finita.',...giudizio(p),...(p.esiti.length?['«Torna» vuol dire andata e ritorno.',p.altro?'C’è anche la misura dell’altro telefono.':'']:[])].filter(Boolean).join('\n'));labVista()}
$('#labApri').hidden=!Q0.has('labsec');$('#labApri').onclick=()=>{if(prova?.fine)prova=null;labApri()};$('#labSi').onclick=()=>{if(prova?.fase==='chiesto')labCorri(prova)};$('#labNo').onclick=()=>{if(prova)labFine(prova,Error('hai detto di no'))};$('#labFerma').onclick=()=>{if(prova){prova.annullata=true;labFine(prova,Error('prova annullata'))}};
$('#labCopia').onclick=async()=>{const t='PROVA TOR '+JSON.stringify({mio:prova.dati,altro:prova.altro||null});try{await navigator.clipboard.writeText(t);$('#labCopia').textContent='Copiato'}catch{}setTimeout(()=>$('#labCopia').textContent='Copia i risultati',2500)};
$('#labX').onclick=()=>{if(prova&&!prova.fine)return;if(history.state?.chat)history.back();else $('#lab').hidden=true};

/* ---------- presenza ----------
   Un battito al minuto finche' la pagina e' visibile: passa dal relay ma non viene conservato. */
const vivi={},UMORI={si:'In linea',assente:'Assente',occupato:'Occupato',invisibile:'Invisibile'},inLinea=k=>Date.now()-(vivi[k]?.t||0)<150000;let umore=mem('umore')||'si';if(!UMORI[umore])umore='si';
let ultimo=0,chiediBattito=0;function batti(via){if(fermo||!io?.pr||umore==='invisibile'&&!via)return;if(!via&&Date.now()-ultimo<1500){clearTimeout(batti.t);batti.t=setTimeout(batti,1600);return}ultimo=Date.now();
  const ev=finalizeEvent({kind:VIVO,created_at:Math.floor(Date.now()/1000),tags:[['t',segno(io.pr)]],content:nip44.encrypt(JSON.stringify({s:via===true?'via':umore,w:VERSIONE,...(chiediBattito&&via!==true?{r:1}:{})}),daHex(io.pr))},daHex(io.s));if(via!==true)chiediBattito=0;for(const c of canali)if(c.pronto&&!c.senzaPresenza)c.manda(ev).then(([ok,m])=>{if(!ok&&c.pronto&&!passeggero(m)){c.senzaPresenza=true;nota(`relay ${c.n}: non accetta la presenza, resta per i messaggi`)}})}
setInterval(()=>{if(!io||fermo)return;if(!document.hidden||tenuto()){batti();canali.forEach(c=>{c.polso();c.copie();c.svuota()})}disegna()},60000);
/* ---------- suoni ----------
   Originali, generati qui. Solo a pagina aperta e visibile; con lo stato Occupato si tace. */
let ac=null;addEventListener('pointerdown',()=>{try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}});
function colpo(q,f,f2,d,v,tipo='triangle'){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+q;o.type=tipo;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
const SUONI={arrivo(){for(const q of[0,.13,.34])colpo(q,q===.34?330:240,q===.34?210:130,.11,.5)},entra(){colpo(0,392,400,.16,.16,'sine');colpo(.12,587,600,.28,.18,'sine')},invio(){colpo(0,900,1500,.05,.1,'square')},squillo(){for(const q of[0,.18,.36,.54,.9,1.08,1.26,1.44])colpo(q,q%.36<.1?880:660,q%.36<.1?860:640,.16,.35)},attesa(){colpo(0,425,425,.9,.1,'sine')}};
function suono(n){if(document.hidden||umore==='occupato')return;document.documentElement.dataset.suono=n;if(ac?.state==='running')SUONI[n]()}
/* ---------- in linea anche con la pagina ridotta ----------
   Android congela Chrome pochi secondi dopo che sparisce e gli chiude i collegamenti, a meno che stia riproducendo qualcosa.
   Percio' la pagina tiene in funzione un suono che non si sente: 30 Hz a un trecentesimo del volume. Il silenzio vero non conta, Chrome lo riconosce.
   Nella tendina delle notifiche compare «Io Ti Vedo»: da li' si puo' mettere in pausa, cioe' andare via. */
let filo=null,inPausa=false;const sfondo=()=>mem('sfondo')!==0,tenuto=()=>!!filo&&!filo.paused&&!fermo;
function onda(){const hz=8000,n=hz*30,b=new DataView(new ArrayBuffer(44+n*2)),t=(i,x)=>[...x].forEach((c,k)=>b.setUint8(i+k,c.charCodeAt(0)));t(0,'RIFF');b.setUint32(4,36+n*2,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,hz,true);b.setUint32(28,hz*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.round(Math.sin(2*Math.PI*30*i/hz)*110),true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
let provaFilo=false;async function reggi(){if(!io||fermo||!sfondo()||inPausa||tenuto()||provaFilo||document.hidden||!mem('collegato'))return;provaFilo=true;try{if(!filo){filo=new Audio(onda());filo.loop=true;
      filo.addEventListener('pause',()=>{if(fermo||inPausa||!sfondo())return;nota('sottofondo interrotto da un’altra app');if(document.hidden)batti(true)});filo.addEventListener('playing',()=>{nota('sottofondo attivo');batti();cartello();vistaSfondo()});
      const m=navigator.mediaSession;if(m){const su=(a,f)=>{try{m.setActionHandler(a,f)}catch{}},basta=()=>{inPausa=true;filo.pause();nota('sottofondo messo in pausa');if(document.hidden)batti(true);cartello();vistaSfondo()};su('pause',basta);su('stop',basta);su('play',()=>{inPausa=false;filo.play().catch(()=>{});batti()})}}
    await filo.play()}catch(e){if(e.name!=='NotAllowedError')nota('sottofondo: '+errore(e))}finally{provaFilo=false;vistaSfondo()}}
// Il cartello nella tendina dice in silenzio che cosa succede.
let scritto='';function cartello(){if(!filo||!navigator.mediaSession||!globalThis.MediaMetadata)return;const n=msg.filter(q=>q.da&&!q.v&&(gente[q.con]||vivoG(gruppoDi(q.con)))).length,p=chiamata,t=p&&!p.fine&&p.fase==='squilla'?p.g.n+' ti sta chiamando':n?(n===1?'1 messaggio nuovo':n+' messaggi nuovi'):tenuto()?'Sei in linea':'In pausa';if(t===scritto)return;scritto=t;
  navigator.mediaSession.metadata=new MediaMetadata({title:t,artist:'Io Ti Vedo',artwork:[{src:new URL('icone/512.png',location.href).href,sizes:'512x512',type:'image/png'}]})}
function vistaSfondo(){$('#sfondo').textContent='Resta in linea con la pagina ridotta: '+(sfondo()?'sì':'no');$('#sfondo').setAttribute('aria-pressed',sfondo())}
$('#sfondo').onclick=()=>{const v=!sfondo();mem('sfondo',v?1:0);inPausa=false;if(v)reggi();else filo?.pause();vistaSfondo()};vistaSfondo();
addEventListener('pointerup',()=>{if(!tenuto()){inPausa=false;reggi()}},true);
document.addEventListener('freeze',()=>{batti(true);nota('Android congela la pagina')});
// Se l'orologio fa un salto, il telefono ha dormito: i collegamenti possono sembrare vivi ed essere morti. Si prova subito, senza aspettare.
let tic=Date.now();setInterval(()=>{const salto=Date.now()-tic;tic=Date.now();if(salto<20000||!io||fermo)return;nota(`il telefono ha dormito ${Math.round(salto/1000)} s, ricontrollo la rete`);batti();canali.forEach(c=>c.pronto?c.polso(true):c.sveglia?.())},5000);
/* ---------- chiamate ----------
   Chi riceve lo squillo prepara subito un indirizzo .onion usa e getta, ma lo manda solo se risponde. Tutto passa da Tor: non c'e' ripiego sulla rete diretta. */
const cT=t=>{$('#callTesto').textContent=t;$('#callTesto').hidden=!t},mmss=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
const ERR={NotAllowedError:'Il microfono è bloccato. Tocca il lucchetto accanto all’indirizzo, o le impostazioni dell’app, e consenti il microfono.',NotFoundError:'Non trovo un microfono.',NotReadableError:'Il microfono è occupato da un’altra app.'};
function vistaCall(){cartello();const p=chiamata,f=p?.fase,vivo=p&&!p.fine;$('#call').hidden=!p;if(!p)return;$('#callNome').textContent=p.g.n;
  for(const[id,v]of[['callSi',vivo&&f==='squilla'],['callSiVideo',vivo&&f==='squilla'],['callNo',vivo&&f==='squilla'],['callMuto',vivo&&f==='parlo'],['callCam',vivo&&f==='parlo'],['callGira',vivo&&f==='parlo'&&!!p.cam],['callFine',vivo&&f!=='squilla'],['callRichiama',p.fine&&inLinea(p.g.k)],['callEsci',p.fine]])$('#'+id).hidden=!v;
  $('#callFine').textContent=f==='parlo'?'Chiudi':'Annulla';$('#callSi').textContent='Rispondi';$('#callSiVideo').textContent=p.video?'Solo voce':'Con video';$('#callIo').hidden=!vivo||!p.cam;$('#callLui').hidden=!vivo||!p.vedo;
  $('#callMuto').setAttribute('aria-pressed',!!p.muto);$('#callMuto').textContent=p.muto?'Microfono spento':'Microfono';$('#callCam').textContent=p.cam?'Spegni video':'Accendi video'}
const nuovaCall=(g,id,ruolo,fase,video)=>{chiamata={g,id,ruolo,fase,video,stop:[],risorse:[],tempi:{},t0:performance.now(),verso:'user'};if(!history.state?.chat)history.pushState({chat:1,call:1},'');accendi();$('#callTempo').textContent='';vistaCall();return chiamata};
async function apriMic(p){p.ctx=new AudioContext({sampleRate:48000,latencyHint:'interactive'});p.ctx.resume().catch(()=>{});const m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});if(p.fine){m.getTracks().forEach(t=>t.stop());throw Error('annullata')}p.mic=m;m.getAudioTracks()[0].onended=()=>{if(!p.fine)fineCall(p,'Il microfono si è spento.')}}
async function apriCam(p,verso=p.verso){const m=await navigator.mediaDevices.getUserMedia({video:{facingMode:verso,width:{ideal:640},height:{ideal:480},frameRate:{ideal:15}}});if(p.fine){m.getTracks().forEach(t=>t.stop());return}spegniCam(p);p.cam=m;p.verso=verso;const v=$('#callIo');v.srcObject=m;v.classList.toggle('specchio',verso==='user');v.play().catch(()=>{});p.media?.occhio(v);vistaCall()}
function spegniCam(p,dillo){p.cam?.getTracks().forEach(t=>t.stop());p.cam=null;$('#callIo').srcObject=null;if(dillo)p.media?.occhio(null)}
const provaCam=async(p,v)=>{try{await apriCam(p,v)}catch(e){nota('fotocamera: '+errore(e));p.avviso=e.name==='NotAllowedError'?'Fotocamera bloccata: resta la voce.':'Fotocamera non disponibile: resta la voce.'}};
function squilla(p){const giro=()=>{if(p.fine||p.fase!=='squilla'&&p.fase!=='chiamo')return;if(!document.hidden&&umore!=='occupato'){document.documentElement.dataset.suono='squillo';if(ac?.state==='running')p.fase==='squilla'?SUONI.squillo():p.suona&&SUONI.attesa()}if(p.fase==='squilla')navigator.vibrate?.([300,200,300]);setTimeout(giro,3000)};giro()}
async function chiama(g,video){if(inChiamata()||prova&&!prova.fine)return;const p=nuovaCall(g,hex(crypto.getRandomValues(new Uint8Array(16))),'chiama','chiamo',video);cT('Preparo la chiamata…');
  try{if(!await puoChiamare())throw Error('Questo browser non può fare chiamate. Serve Chrome.');if(!inLinea(g.k))throw Error(g.n+' non è in linea adesso.');await apriMic(p);if(video)await provaCam(p);if(p.fine)return;
    cT('Cerco '+g.n+'…');nota('chiamata a '+g.n+(video?' con video':''));await segnala(g,{id:p.id,che:'squillo',video},21);p.squillo=Date.now();squilla(p);
    await entro(new Promise(ok=>{p.risposta=ok;if(p.onion)ok()}),60000,'nessuna risposta').catch(e=>{if(!p.fine){p.persa=true;throw Error(p.suona?g.n+' non ha risposto.':g.n+' non ha risposto. Deve avere Io Ti Vedo aperto e aggiornato.')}throw e});await collegaCall(p)}
  catch(e){fineCall(p,ERR[e.name]||errore(e))}}
async function rispondi(video){const p=chiamata;if(!p||p.fine||p.fase!=='squilla')return;p.fase='collego';vistaCall();cT('Preparo la chiamata…');try{await apriMic(p);if(video)await provaCam(p);if(p.fine)return;cT('Preparo il collegamento…');p.hs=await p.pub;if(p.fine)return;await segnala(p.g,{id:p.id,che:'indirizzo',onion:p.hs.onionAddress,segreto:p.segreto},21);await collegaCall(p)}catch(e){fineCall(p,ERR[e.name]||errore(e))}}
async function collegaCall(p){p.fase='collego';vistaCall();cT('Mi collego a '+p.g.n+' attraverso Tor…');p.c=await tor();const[voce,video]=await flussi(p,2);if(p.fine)return;nota(`chiamata: flussi pronti in ${sec(p.tempi.flussi2)}`);
  const m=await avviaMedia({voce,video,segreto:p.segreto,ruolo:p.ruolo,ctx:p.ctx,mic:p.mic,tela:$('#callLui'),nota,finita:(perche,mia)=>fineCall(p,mia?'Chiamata finita.':/dall’altra/.test(perche)?p.g.n+' ha chiuso.':perche[0].toUpperCase()+perche.slice(1)+'.',true),
    stato(x){if(p.fine)return;if('video'in x){p.vedo=x.video;vistaCall()}if(x.senzaVideo){spegniCam(p);p.avviso=x.senzaVideo;vistaCall()}if('secondi'in x){$('#callTempo').textContent=mmss(x.secondi)+(x.ritardo!=null?` · ritardo ${(x.ritardo/1000).toFixed(1).replace('.',',')} s`:'');cT(x.debole?'Linea debole…':p.vedo?'':p.avviso||'Parla: '+p.g.n+' ti sente.')}}});
  if(p.fine||!m){m?.fine();return}p.media=m;p.fase='parlo';p.inizio=Date.now();if(p.cam)m.occhio($('#callIo'));cT('Parla: '+p.g.n+' ti sente.');vistaCall()}
function fineCall(p,perche,zitto){if(p.fine)return;p.fine=true;p.chiusa=Date.now();const parlava=p.fase==='parlo',sq=p.fase==='squilla';if(p.media){nota(p.media.riga());p.media.fine().catch(()=>{})}for(const f of p.stop.splice(0))f();const via=()=>{for(const x of p.risorse.splice(0))chiudi(x);p.pub?.then(chiudi,()=>{});p.ctx?.close().catch(()=>{})};p.media?setTimeout(via,1600):via();
  p.mic?.getTracks().forEach(t=>t.stop());spegniCam(p);p.vedo=false;navigator.vibrate?.(0);if(!parlava)nota('chiamata: '+perche);if(!zitto)segnala(p.g,{id:p.id,che:'no',...(p.occupato?{perche:'rifiuta'}:{})},21).catch(()=>{});
  if(p.ruolo==='chiama'&&p.fase==='chiamo'&&p.squillo&&!p.rifiutata&&(p.persa||Date.now()-p.squillo>5000))scrivi(p.g,`Ti ho ${p.video?'video':''}chiamato alle ${ora(p.squillo)}.`);
  if(p!==chiamata)return;$('#callTempo').textContent=p.inizio?mmss(Math.round((Date.now()-p.inizio)/1000)):'';cT(perche);vistaCall();if(sq||perche==='Chiamata finita.'||perche==='Annullata.')setTimeout(()=>{if(chiamata===p)esciCall()},sq?2500:1200)}
function esciCall(){if(inChiamata())return;chiamata=null;vistaCall();if(history.state?.call&&!aperto)history.back();disegna()}
function segnaleCall(g,x){if(Math.abs(Date.now()/1000-x.created_at)>90)return;let o;try{o=JSON.parse(x.content)}catch{return}if(!/^[0-9a-f]{32}$/.test(o.id))return;const p=chiamata;
  if(o.che==='squillo'){let mia=false;if(inChiamata()&&p.g.k===g.k&&p.ruolo==='chiama'&&p.fase==='chiamo'){if(o.id>p.id)return;mia=true} // ci siamo chiamati insieme: vale lo squillo con l'id piu' basso
    else if(inChiamata()||prova&&!prova.fine)return void segnala(g,{id:o.id,che:'no',perche:'occupato'},21).catch(()=>{});
    if(mia){p.fine=true;for(const f of p.stop.splice(0))f();p.mic?.getTracks().forEach(t=>t.stop());p.ctx?.close().catch(()=>{});spegniCam(p)}
    puoChiamare().then(si=>{if(!si){scriviPersa(g,o);return segnala(g,{id:o.id,che:'no',perche:'browser'},21)}if(inChiamata())return;
      const n=nuovaCall(g,o.id,'risponde','squilla',!!o.video);nota('chiamata da '+g.n);n.segreto=hex(crypto.getRandomValues(new Uint8Array(32)));n.pub=(async()=>{const h=await entro((await tor()).publishOnionService(),120000,'pubblicazione dell’indirizzo',chiudi).catch(e=>{nota('chiamata, indirizzo: '+errore(e));throw Error('Tor non è riuscito a preparare il collegamento. Riprovate.')});if(n.fine)chiudi(h);else n.risorse.push(h);return h})();n.pub.catch(e=>nota('chiamata: '+errore(e)));
      segnala(g,{id:o.id,che:'suona'},21).catch(()=>{});if(mia)return rispondi(p.video);cT(o.video?'Ti sta videochiamando.':'Ti sta chiamando.');squilla(n);setTimeout(()=>{if(n.fase==='squilla')fineCall(n,'Chiamata persa.',true)},65000)}).catch(e=>nota('chiamata: '+errore(e)));return}
  if(!p||p.fine||p.id!==o.id||p.g.k!==g.k)return;
  if(o.che==='no'){p.rifiutata=true;fineCall(p,o.perche==='occupato'?g.n+' è già in un’altra chiamata.':o.perche==='browser'?g.n+' usa un browser che non fa chiamate. Gli serve Chrome.':p.fase==='squilla'?g.n+' ha smesso di chiamare.':p.fase==='chiamo'?g.n+' non può rispondere.':g.n+' ha chiuso.',true)}
  else if(p.ruolo==='chiama'&&o.che==='suona'){p.suona=true;if(p.fase==='chiamo')cT('Sta squillando da '+g.n+'…')}
  else if(p.ruolo==='chiama'&&p.fase==='chiamo'&&o.che==='indirizzo'&&/^[a-z2-7]{56}\.onion$/.test(o.onion)&&/^[0-9a-f]{64}$/.test(o.segreto)){p.onion=o.onion;p.segreto=o.segreto;p.risposta?.()}}
// Chi chiamare lo sceglie sempre la persona.
function vistaScegli(){if($('#scegli').hidden)return;const l=Object.values(gente).filter(g=>!tolti().includes(g.k)).sort((a,b)=>inLinea(b.k)-inLinea(a.k)||a.n.localeCompare(b.n)),f=JSON.stringify(l.map(g=>[g.k,g.n,g.num,g.pr,inLinea(g.k)]));if($('#chiChiamo').dataset.f===f)return;$('#chiChiamo').dataset.f=f;
  $('#chiChiamo').replaceChildren(...l.map(g=>{const su=g.pr&&inLinea(g.k),d=nodo('div','','scelta'+(su?'':' via')),n=nodo('p',g.n);n.append(nodo('small',g.num||'','uin'));if(!su)n.append(nodo('small',!g.pr?'non ha ancora accettato':'non in linea'));d.append(n);if(su){const z=nodo('div','','tasti');for(const[t,v]of[['Voce',false],['Video',true]]){const b=nodo('button',t);b.setAttribute('aria-label',(v?'Videochiama ':'Chiama ')+g.n);b.onclick=()=>{$('#scegli').hidden=true;chiama(g,v)};z.append(b)}d.append(z)}return d}));
  $('#scegliTesto').textContent=!l.length?'Prima aggiungi un amico.':l.some(g=>g.pr&&inLinea(g.k))?'Tocca «Voce» o «Video» accanto a chi vuoi chiamare.':'Adesso non c’è nessuno in linea.'}
$('#telefona').onclick=()=>{$('#scegli').hidden=false;if(!history.state?.chat)history.pushState({chat:1},'');vistaScegli()};$('#x5').onclick=()=>history.state?.chat?history.back():$('#scegli').hidden=true;$('#versione').textContent='Rete · versione '+VERSIONE;
const scriviPersa=(g,o)=>nota(g.n+' ha chiamato'+(o.video?' con video':'')+', ma questo browser non fa chiamate');
$('#chiamaVoce').onclick=()=>gente[aperto]&&chiama(gente[aperto],false);$('#chiamaVideo').onclick=()=>gente[aperto]&&chiama(gente[aperto],true);
$('#callSi').onclick=()=>rispondi(chiamata.video);$('#callSiVideo').onclick=()=>rispondi(!chiamata.video);$('#callNo').onclick=()=>fineCall(chiamata,'Hai rifiutato la chiamata.');$('#callFine').onclick=()=>fineCall(chiamata,chiamata.fase==='parlo'?'Chiamata finita.':'Annullata.');$('#callEsci').onclick=esciCall;$('#callRichiama').onclick=()=>{const p=chiamata;chiamata=null;chiama(p.g,p.video)};
$('#callMuto').onclick=()=>{const p=chiamata;p.muto=!p.muto;p.media?.muto(p.muto);vistaCall()};
$('#callCam').onclick=async()=>{const p=chiamata,b=$('#callCam');b.disabled=true;p.avviso='';if(p.cam){spegniCam(p,true);vistaCall()}else await provaCam(p);b.disabled=false};
$('#callGira').onclick=async()=>{const p=chiamata,b=$('#callGira'),v=p.verso==='user'?'environment':'user';b.disabled=true;p.cam?.getTracks().forEach(t=>t.stop());await provaCam(p,v);if(p.cam&&p.cam.getVideoTracks()[0].readyState==='ended')await provaCam(p,v==='user'?'environment':'user');b.disabled=false};
addEventListener('popstate',()=>{if(inChiamata())history.pushState({chat:1,call:1},'')});addEventListener('pagehide',()=>{if(inChiamata())fineCall(chiamata,'Pagina chiusa.')});
/* ---------- persone nella stessa citta' ----------
   Si scrive una citta' qualsiasi, di qualunque paese: nessun elenco, nessun GPS. S'incontrano quelli che stanno cercando la stessa citta' nello stesso momento.
   La citta' e' volatile: sta solo in questa variabile, non finisce mai ne' nella memoria del telefono ne' nel registro, e sparisce quando si smette, si chiude la pagina o passano due ore.
   Chi cerca si annuncia ogni 40 secondi con eventi effimeri e chiavi usa e getta, che il relay non conserva. Ma un nome di citta' si indovina: chi cerca va considerato pubblico finche' cerca. */
for(const k of['vicino','cercoIn'])localStorage.removeItem('oicq15_'+k); // resti della 048, che la salvava
let citta=null,dicoV='',eccoT=0,ultimoEcco=0;const vicini=new Map(),andati=new Map(),DURATA=(+Q0.get('orav')||7200)*1000;
const liscia=t=>t.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const segnoV=l=>hex(sha256(T('itv citta segno '+l))).slice(0,32),chiaveV=l=>sha256(T('itv citta chiave '+l)),ascolta=()=>canali.forEach(c=>c.segui());
function eccomi(via){clearTimeout(eccoT);eccoT=0;if(!citta||fermo||umore==='invisibile'&&via!==true||!io.num)return;ultimoEcco=Date.now();const t=Math.floor(Date.now()/1000),segno=segnoV(citta.l),interno=finalizeEvent({kind:22,created_at:t,tags:[['v',segno]],content:JSON.stringify({n:io.n,num:io.num,s:via===true?'via':umore})},daHex(io.s)),ev=finalizeEvent({kind:VIVO,created_at:t,tags:[['t',segno]],content:nip44.encrypt(JSON.stringify(interno),chiaveV(citta.l))},generateSecretKey());for(const c of canali)if(c.pronto)c.manda(ev)}
function smettiCitta(zitto){if(!citta)return;eccomi(true);citta=null;vicini.clear();andati.clear();$('#citta').value='';dicoV='';if(!zitto)ascolta();disegna()}
function arrivaVicino(ev,tag){if(!citta||tag!==segnoV(citta.l))return false;try{const x=JSON.parse(nip44.decrypt(ev.content,chiaveV(citta.l)));if(x.kind!==22||x.pubkey===io.k||Math.abs(Date.now()/1000-x.created_at)>150||!verifyEvent(x)||x.tags[0]?.[1]!==tag||(mem('no')||[]).includes(x.pubkey)||(mem('nascosti')||[]).includes(x.pubkey))return true;
    const o=JSON.parse(x.content);if(x.created_at<=(andati.get(x.pubkey)||0))return true;if(o.s==='via'){andati.set(x.pubkey,x.created_at);vicini.delete(x.pubkey);vistaVicini();return true}
    if(typeof o.n!=='string'||!o.n.trim()||!/^\d{3}-\d{3}-\d{3}$/.test(o.num)||vicini.size>=100&&!vicini.has(x.pubkey))return true;
    if(!vicini.has(x.pubkey)&&!eccoT)eccoT=setTimeout(eccomi,Math.max(300+Math.random()*1200,8000-(Date.now()-ultimoEcco))); // e' appena arrivato: gli si risponde senza fargli aspettare il giro
    vicini.set(x.pubkey,{k:x.pubkey,n:o.n.trim().slice(0,30),num:o.num,s:UMORI[o.s]?o.s:'si',t:Date.now(),che:vicini.get(x.pubkey)?.che});vistaVicini()}catch{}return true}
function vistaVicini(){for(const[k,x]of vicini)if(Date.now()-x.t>110000)vicini.delete(k);if(citta&&Date.now()-citta.t>DURATA){smettiCitta();dicoV='Sono passate due ore: ho smesso di cercare e ho cancellato la città.'}
  const l=[...vicini.values()].sort((a,b)=>a.n.localeCompare(b.n)),quanti=l.length===1?'una persona':l.length?l.length+' persone':'ancora nessuno';$('#visibile').hidden=!citta;if(citta)$('#visibileTesto').textContent=`Cerchi a ${citta.n}: ${quanti}`;if($('#vicini').hidden)return;
  const ok=mem('adulto');$('#viciniAdulto').hidden=!!ok;$('#cittaForm').hidden=!ok||!!citta;$('#viciniGente').hidden=!citta;$('#viciniNo').hidden=!citta;
  $('#viciniTesto').textContent=dicoV||(!ok?'Trovi chi sta cercando la tua stessa città in questo momento.\n\nSono persone che non conosci: qui si entra solo da maggiorenni.':!citta?'Trovi chi sta cercando la stessa città in questo momento, in qualunque paese. Scrivila come la chiamano lì: Milano, non Milan.\n\nFinché cerchi, gli altri vedono il tuo soprannome e il tuo numero. Per scriverti devono chiederti di aggiungerti.\n\nLa città non viene salvata: quando smetti sparisce.':`${citta.n}: ${quanti}.${umore==='invisibile'?' Sei invisibile: gli altri non ti trovano.':l.length?'':' Puoi tornare ai contatti: continuo a cercare finché non tocchi «Smetti», al massimo per due ore.'}`);
  const f=JSON.stringify(l.map(x=>[x.k,x.n,x.num,x.s,x.che,!!gente[x.k]&&!tolti().includes(x.k),!!cerco[x.num]]));if($('#viciniGente').dataset.f===f)return;$('#viciniGente').dataset.f=f;
  $('#viciniGente').replaceChildren(...l.map(x=>{const d=nodo('div','','scelta'),n=nodo('p',x.n);n.append(nodo('small',x.num,'uin'));if(x.s!=='si')n.append(nodo('small',UMORI[x.s]));d.append(n);const amico=gente[x.k]&&!tolti().includes(x.k);if(amico||cerco[x.num]||x.che)n.append(nodo('small',amico?'è già fra i tuoi contatti':x.che||'richiesta mandata'));
    if(!amico){const z=nodo('div','','tasti'),a=nodo('button','Aggiungi'),b=nodo('button','Nascondi');a.disabled=!!cerco[x.num]||x.che==='un momento…';a.setAttribute('aria-label','Aggiungi '+x.n);b.setAttribute('aria-label','Nascondi '+x.n);
      // Il numero scritto nella scheda deve essere davvero il suo: si ricalcola dalla sua chiave prima di chiedergli l'amicizia.
      a.onclick=async()=>{const su=t=>{const y=vicini.get(x.k);if(y)y.che=t;vistaVicini()};su('un momento…');try{if(await numeroDi(x.k)!==x.num)return su('questo numero non è il suo: meglio lasciar perdere');su(await aggiungi(x.num)||'')}catch(e){su(errore(e))}};b.onclick=()=>{mem('nascosti',[...new Set([...(mem('nascosti')||[]),x.k])].slice(-300));vicini.delete(x.k);vistaVicini()};z.append(a,b);d.append(z)}return d}))}
$('#apriVicini').onclick=$('#visibileVedi').onclick=()=>{$('#nuovo').hidden=true;$('#vicini').hidden=false;if(!history.state?.chat)history.pushState({chat:1},'');if(!citta)$('#citta').value='';dicoV='';vistaVicini()};
$('#viciniAdulto').onclick=()=>{mem('adulto',1);vistaVicini();$('#citta').focus()};
$('#cittaForm').onsubmit=e=>{e.preventDefault();const n=$('#citta').value.trim().replace(/\s+/g,' ').slice(0,60),l=liscia(n);if(!l){dicoV='Scrivi il nome di una città.';vistaVicini();return}$('#citta').blur();dicoV='';vicini.clear();andati.clear();citta={n,l,t:Date.now()};ascolta();disegna();setTimeout(eccomi,1200)};
$('#viciniNo').onclick=$('#visibileNo').onclick=()=>smettiCitta();$('#x6').onclick=()=>{if(history.state?.chat)history.back();else $('#vicini').hidden=true};
addEventListener('pagehide',()=>smettiCitta(true));setInterval(()=>{if(citta&&(!document.hidden||tenuto()))eccomi()},40000);setInterval(vistaVicini,4000);
/* ---------- schermo ---------- */
const nodo=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
const COL={si:['#ffd34d','#e8a51c'],assente:['#f3e7bd','#b9a25a'],occupato:['#f08a72','#b23a22'],invisibile:['#cfe0ee','#6d8ba3'],via:['#b9b7ad','#8d8b80']};
const lampada=u=>{const[a,b]=COL[u]||COL.via,d=document.createElement('template');d.innerHTML=`<svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true"><path d="M6 5a4 4 0 0 1 8 0" fill="none" stroke="#3c3b35" stroke-width="1.6"/><path d="M4 5h12l1.5 3h-15z" fill="#3c3b35"/><path d="M4 8h12v10H4z" fill="${a}" stroke="#3c3b35" stroke-width="1.4"/><path d="M10 10c2 2.4 2.6 3.500 2.600 4.700a2.600 2.600 0 0 1-5.200 0C7.400 13.500 8 12.400 10 10z" fill="${b}"/><path d="M3 18h14v3H3z" fill="#3c3b35"/></svg>`;return d.content.firstChild};
const busta_=()=>{const d=document.createElement('template');d.innerHTML='<svg class="busta" width="22" height="16" viewBox="0 0 22 16" role="img" aria-label="Messaggio nuovo"><path d="M1 1h20v14H1z" fill="#fff" stroke="#3c3b35" stroke-width="1.5"/><path d="M1 1l10 8L21 1" fill="none" stroke="#3c3b35" stroke-width="1.5"/></svg>';return d.content.firstChild};
const dice=y=>y.letto?'Consegnato':!fatto(y.su)?'Solo su questo telefono, non chiudere':Date.now()-copia(y)>7*GIORNO*1000?'Copia scaduta, la rinnovo appena mi collego':'Copia cifrata sul relay, puoi chiudere';
// Ogni contatto ha la sua bozza, conservata anche se Android chiude la pagina.
const bozze=mem('bozze')||{};let mostrato=null;const tieni=()=>{if(!mostrato)return;const t=$('#testo').value;if(t)bozze[mostrato]=t;else delete bozze[mostrato];mem('bozze',bozze)};$('#testo').addEventListener('input',tieni);
function cambiaChat(){if(mostrato===aperto)return;mostrato=aperto;$('#testo').value=bozze[aperto]||'';nonSicuro();fermaV();if(vr&&vr.k!==aperto)buttaReg()}
let sicuro=0,timerTogli;function nonSicuro(){clearTimeout(timerTogli);sicuro=0;$('#togli').textContent=gruppoDi(aperto)?'Info':'Togli'}
const quando=q=>Math.min(q.o,q.r||q.o); // un telefono con l'orologio avanti non tiene i suoi messaggi in fondo
let ultima='';
function disegna(){if(fermo||!io)return;labVista();vistaScegli();vistaVicini();vistaPg();const stat=k=>inLinea(k)?vivi[k].s:'via',tutti=Object.values(gente),tolti=mem('tolti')||[],l=tutti.filter(g=>!tolti.includes(g.k)).sort((a,b)=>a.n.localeCompare(b.n)),nuovi=k=>msg.filter(q=>q.con===k&&q.da&&!q.v).length;
  cambiaChat();vistaV();const g=gente[aperto],G=vivoG(gruppoDi(aperto))&&gruppoDi(aperto),lg=elencoG();let c=0;$('#chat').hidden=!g&&!G;$('#dentro').classList.toggle('parla',!!(g||G));$('#chatFoto').hidden=!G;$('#testo').disabled=$('#modulo button').disabled=!!G&&(G.mio!=='si'||!dentroG(G).length||!!G.m[io.k]?.z);if(G)$('#togli').textContent='Info';if(G&&$('#chatFoto').dataset.f!==G.id+G.fh+!!G.f){$('#chatFoto').dataset.f=G.id+G.fh+!!G.f;$('#chatFoto').replaceChildren(figura(G.f))}
  if(G)c=chatG(G);
  if(g){const box=$('#msg'),basso=box.scrollHeight-box.scrollTop-box.clientHeight<60||box.dataset.k!==g.k;$('#conChi').textContent=g.n+' · '+(!g.pr?(g.nuovo?'deve accettarti':'aspetto che risponda'):UMORI[stat(g.k)]||'Non in linea');$('#suoNumero').textContent=g.num||'';$('#chiama').hidden=!g.pr;$('#etichetta').textContent='Messaggio per '+g.n;
    const mm=msg.filter(q=>q.con===g.k).sort((a,b)=>quando(a)-quando(b)).map(y=>{if(y.da&&!y.v&&!document.hidden){y.v=1;c=1}const p=nodo('p','',y.da?'suo':'mio');p.append(nodo('b',(y.da?g.n:io.n)+' ('+ora(y.o)+')'),y.voce?nodoV(y):nodo('span',y.t),nodo('small',y.da?'arrivato '+ora(y.r):y.voce?diceV(y):dice(y)));return p});
    for(const v of Object.values(vociA))if(v.con===g.k)mm.push(nodo('p',`Sta arrivando un vocale di ${tempoV(v.s+.5)}: ${Object.keys(v.ho).length} di ${v.n}`,'sys'));box.replaceChildren(...mm);box.dataset.k=g.k;if(basso)box.scrollTop=1e9}
  if(c)salva();
  const tot=l.reduce((n,g)=>n+nuovi(g.k),0)+lg.reduce((n,G)=>n+nuoviG(G),0);cartello();document.title=(tot?`(${tot}) `:'')+'Io Ti Vedo';
  const firma=JSON.stringify([l.map(g=>[g.k,g.n,stat(g.k),nuovi(g.k),g.num,!g.pr]),aperto,umore,chiede,cerco,mem('collegato'),vecchi,Object.values(gruppi).map(G=>[G.id,G.mio,G.v,G.fh,!!G.f,Object.keys(G.m).length,nuoviG(G)])]);if(firma===ultima)return;ultima=firma;striscia();
  const riga=g=>{const u=stat(g.k),n=nuovi(g.k),b=nodo('button','','riga'+(u==='via'?' via':'')+(n?' nuovo':'')+(g.k===aperto?' qui':''));const no=nodo('span',g.n,'no');no.append(nodo('small',g.num||'…','uin'));b.append(lampada(u),no);if(u==='assente'||u==='occupato')b.append(nodo('small',UMORI[u]));if(!g.pr)no.append(nodo('small',g.nuovo?'deve ancora accettarti':'aspetto che risponda'));if(n)b.append(busta_());b.onclick=()=>{history[history.state?.chat?'replaceState':'pushState']({chat:1},'');aperto=g.k;disegna();if(matchMedia('(min-width:720px)').matches)$('#testo').focus()};return b};
  const tasto=(t,f)=>{const b=nodo('button',t);b.onclick=f;return b},blocco=(t,x,...bb)=>{const d=nodo('div','','avviso'),p=nodo('p',t);p.append(nodo('small',x));const z=nodo('div','','tasti');z.append(...bb);d.append(p,z);return d};
  const chi=Object.values(chiede).map(q=>blocco(q.n+' vuole aggiungerti',q.num?'Numero '+q.num:'',tasto('Rifiuta',()=>rifiuta(q.k)),tasto('Accetta',()=>accetta(q.k)))),ric=Object.entries(cerco).map(([n,v])=>blocco(n,v.doppio?'Due persone diverse usano questo numero: non aggiungo nessuno. Senti il tuo amico a voce.':'Lo sto cercando. Appare qui appena apre Io Ti Vedo.',tasto('Lascia stare',()=>{delete cerco[n];delete prove[n];cambiato()})));
  const invG=Object.values(gruppi).filter(G=>G.mio==='inv').map(G=>{const d=nodo('div','','avviso invG'),t=nodo('p',G.n),z=nodo('div','','tasti');t.append(nodo('small',G.m[G.am].n+' ti invita in questo gruppo'));z.append(tasto('Rifiuta',()=>rifiutaG(G)),tasto('Unisciti',()=>{entraInG(G);apriG(G)}));d.append(figura(G.f),t,z,nodo('small',`Ci sono: ${nomi(G)}. Chi ne fa parte vedrà il tuo nome e il tuo numero.`));return d});
  const su=l.filter(g=>stat(g.k)!=='via'),giu=l.filter(g=>stat(g.k)==='via');
  $('#gente').replaceChildren(...l.filter(g=>vecchi[g.k]).map(g=>blocco(g.n+' ha ancora la versione vecchia','Su quel telefono chiudi Io Ti Vedo e riaprilo. Poi potete chiamarvi.',tasto('Ho capito',()=>{delete vecchi[g.k];disegna()}))),...invG,...chi,...ric,...(lg.length?[nodo('p',`Gruppi (${lg.length})`,'gr'),...lg.map(rigaG)]:[]),...(su.length?[nodo('p',`In linea (${su.length})`,'gr'),...su.map(riga)]:[]),...(giu.length?[nodo('p',`Non in linea (${giu.length})`,'gr'),...giu.map(riga)]:[]));$('#vuoto').hidden=l.length+chi.length+ric.length+lg.length+invG.length>0||!mem('collegato');
  $('#umore').replaceChildren(lampada(umore),nodo('span',UMORI[umore]))}
$('#umore').onclick=()=>{const m=$('#menu');m.hidden=!m.hidden;$('#umore').setAttribute('aria-expanded',!m.hidden)};
$('#menu').replaceChildren(...Object.entries(UMORI).map(([u,t])=>{const b=nodo('button','');b.append(lampada(u),nodo('span',t));b.onclick=()=>{umore=u;mem('umore',u);$('#menu').hidden=true;$('#umore').setAttribute('aria-expanded','false');batti(u==='invisibile');if(u==='invisibile'&&citta)eccomi(true);disegna()};return b}));
document.addEventListener('click',e=>{if(!e.target.closest('.giu'))$('#menu').hidden=true});
/* ---------- altri relay ----------
   Come la lista dei server di eMule, ma cercata dentro la rete: indirizzi noti, indirizzi detti dagli amici, indirizzi letti dagli annunci che i relay gia' ospitano.
   Nessuno e' creduto sulla parola: ogni telefono lascia buste di prova, chiude, riapre e tiene solo chi le ha conservate. */
const CANDIDATI=["lik2ypstv2nvbyfbhzve73p26boufugp3ygnwj2pkyob6avfhtlkxxid", "2jsnlhfnelig5acq6iacydmzdbdmg7xwunm4xl6qwbvzacw4lwrjmlyd", "35vr3xigzjv2xyzfyif6o2gksmkioppy4rmwag7d4bqmwuccs2u4jaid", "7imqzy3ui3gpn4fdsvefaqjrs4zqvytm33h5jmcmzbfc2hmm4qhy2iad", "bitcoinr6de5lkvx4tpwdmzrdfdpla5sya2afwpcabjup2xpi5dulbad", "dmw5wbawyovz7fcahvguwkw4sknsqsalffwctioeoqkvvy7ygjbcuoad", "girwot2koy3kvj6fk7oseoqazp5vwbeawocb3m27jcqtah65f2fkl3yd", "gnostr2jnapk72mnagq3cuykfon73temzp77hcbncn4silgt77boruid", "gp5kiwqfw7t2fwb3rfts2aekoph4x7pj5pv65re2y6hzaujsxewanbqd", "nerostrrgb5fhj6dnzhjbgmnkpy2berdlczh6tuh2jsqrjok3j4zoxid", "nfrelay6saohkmipikquvrn6d64dzxivhmcdcj4d5i7wxis47xwsriyd", "nostrland2gdw7g3y77ctftovvil76vquipymo7tsctlxpiwknevzfid", "nostrwinemdptvqukjttinajfeedhf46hfd5bz2aj2q5uwp7zros3nad", "ollw6hjffdzgwonwlj2tfzza3uvzwxqfk6vgnvtdyqgptp2ojuqnt5id", "oxtrdevav64z64yb7x6rjg4ntzqjhedm5b5zjqulugknhzr46ny2qbad", "pemgkkqjqjde7y2emc2hpxocexugbixp42o4zymznil6zfegx5nfp4id", "pzfw4uteha62iwkzm3lycabk4pbtcr67cg5ymp5i3xwrpt3t24m6tzad:81", "skzzn6cimfdv5e2phjc4yr5v7ikbxtn5f7dkwn5c7v47tduzlbosqmqd", "sovbitgz5uqyh7jwcsudq4sspxlj4kbnurvd3xarkkx2use3k6rlibqd", "sovbitm2enxfr5ot6qscwy5ermdffbqscy66wirkbsigvcshumyzbbqd", "westbtcebhgi4ilxxziefho6bqu5lqwa5ncfjefnfebbhx2cwqx5knyd", "winefiltermhqixxzmnzxhrmaufpnfq3rmjcl6ei45iy4aidrngpsyid", "wineinboxkayswlofkugkjwhoyi744qvlzdxlmdvwe7cei2xxy4gc6ad", "xvgox2zzo7cfxcjrd2llrkthvjs5t7efoalu34s6lmkqhvzvrms6ipyd", "ghaven2hi3qn2riitw7ymaztdpztrvmm337e2pgkacfh3rnscaoxjoad/inbox", "ghaven2hi3qn2riitw7ymaztdpztrvmm337e2pgkacfh3rnscaoxjoad/chat", "5gubskfiukmrqzxl7by6rernvgj24gdw22isib3qygz5ld5crqciqtyd", "agwwuih4l66mb6oxnqk42lfsubhatux3bmcnpmki6cd7nmx5lz2ys6yd", "ht2jgnqgg5qhv4in34yiaglvxr53v23jkgr3yrynekdceblcizuwotqd", "paqnvs7eqxwckk7ohejsfv4lrr77jsiirkfooy4nlq2gulmxoajhlhqd", "ssyf3dvngi4vr74gdcsyuvubv4qoyxhkymbslxiuk67rruyk6i3taoyd", "y44niidtm5ukbnsgij5y2sdtmtwve7d5j52egzlx5p6xkdr3rmw2fhqd", "yhfjs2l3jeph72ddghzvwfcnmtm7w3pduao4wrpucirhyu2s54dxepid"].map(x=>'ws://'+x.slice(0,56)+'.onion'+x.slice(56));
async function dialogo(c,u,f){const w=await c.connectWebSocket(u,{timeoutMs:45000});try{return await f(w,async g=>{const fine=dorme(20000).then(()=>null);for(;;){const x=await Promise.race([w.receive(),fine]);if(!x)return null;if(x.type!=='text')continue;let j;try{j=JSON.parse(x.text)}catch{continue}const v=g(j);if(v!==undefined)return v}})}finally{w.close().catch(()=>{})}}
const ONION=/^wss?:\/\/([a-z2-7]{56})\.onion(:\d{1,5})?(\/[\w\-./]{0,60})?$/i,pulito=u=>{const m=typeof u==='string'&&u.trim().match(ONION);return m?('ws://'+m[1]+'.onion'+(m[2]&&m[2]!==':80'?m[2]:'')+(m[3]||'').replace(/\/+$/,'')).toLowerCase():null},nomeRelay=u=>u.slice(5,14)+(u.match(/\.onion(.+)$/)?.[1]||'').replace(/[^\w]/g,'-');
// Due bustine che scadono in un'ora, niente riempitivi: sono relay offerti gratis da qualcuno. Se regge le copie grandi lo dira' la prima copia vera.
async function provaRelay(c,u){const sk=generateSecretKey(),t=Math.floor(Date.now()/1000),a=hex(crypto.getRandomValues(new Uint8Array(16))),q=crypto.getRandomValues(new Uint8Array(32)),ev=[[KIND,[['t',a],['expiration',String(t+3600)]]],[VIVO,[['t',a]]]].map(([kind,tags])=>finalizeEvent({kind,created_at:t,tags,content:nip44.encrypt('prova',q)},sk)),si=[];
  await dialogo(c,u,async(w,leggi)=>{for(const e of ev){await w.send(JSON.stringify(['EVENT',e]));const x=await leggi(j=>j[0]==='OK'&&j[1]===e.id?[j[2]===true,j[3]]:undefined);si.push(x);if(!x?.[0])return}});
  if(!si[0])throw Error('nessuna risposta');if(!si[0][0])return{no:'rifiuta: '+String(si[0][1]||'').slice(0,60)};let trovata=false,finito=false;await dorme(2000);
  await dialogo(c,u,async(w,leggi)=>{await w.send(JSON.stringify(['REQ','r',{kinds:[KIND],'#t':[a]}]));finito=!!await leggi(j=>{if(j[0]==='EVENT'&&j[2]?.id===ev[0].id)trovata=true;if(j[0]==='CLOSED'||j[0]==='EOSE')return 1})});
  if(!trovata&&!finito)throw Error('nessuna risposta');return trovata?{ok:true,presenza:!!si[1]?.[0]}:{no:'accetta ma non conserva'}}
// Nella rete Nostr gli indirizzi dei relay viaggiano negli annunci (30166, chi li misura) e nei profili (10002, chi li usa).
async function scopriRelay(c){const conta={};for(const k of canali.filter(x=>x.pronto))try{await dialogo(c,k.u,async(w,leggi)=>{await w.send(JSON.stringify(['REQ','d',{kinds:[30166],'#n':['tor'],limit:300}]));let giro=0;await leggi(j=>{if(j[0]==='EVENT'&&j[2]&&(j[2].kind===30166||j[2].kind===10002)){for(const u of new Set((j[2].tags||[]).filter(t=>t[0]==='d'||t[0]==='r').map(t=>pulito(t[1])).filter(Boolean)))(conta[u]??=new Set()).add(j[2].pubkey)}
        if(j[0]==='EOSE'||j[0]==='CLOSED'){if(giro++)return 1;w.send(JSON.stringify(['REQ','e',{kinds:[10002],limit:500}])).catch(()=>{})}})})}catch(e){nota('ricerca relay su '+k.n+': '+errore(e))}
  return Object.entries(conta).sort((a,b)=>b[1].size-a[1].size||(a[0]<b[0]?-1:1)).map(x=>x[0]).slice(0,60)}
// I comuni hanno sempre posto. Gli altri arrivano a tre contando i comuni che funzionano, piu' due posti per quelli degli amici. Chi tace da un giorno non occupa il posto.
const EXTRA=3,AMICI=2,vivoR=([n])=>canali.some(c=>c.n===n&&c.pronto)||Date.now()-Math.max((mem('relayOk')||{})[n]||0,(mem('relayBuoni')||[]).find(x=>x[0]===n)?.[2]||0)<GIORNO*1000;
const diComune=x=>COMUNI.includes(x[1]),comuniSu=()=>RELAY.filter(x=>diComune(x)&&vivoR(x)).length,aggiunti=()=>RELAY.slice(BASE.length).filter(x=>!diComune(x)&&vivoR(x)).length;
const posto=che=>che==='comune'||(che==='amico'?aggiunti()<EXTRA+AMICI:aggiunti()+comuniSu()<EXTRA);
let cercando=false,ancoraR=false,dalCollegamento=0,soloDa=0,prossimoGiro=0,pausaGiro=60000;const secR=(k,d)=>(+Q0.get(k)||d)*1000;
function adottaRelay(u){const n=nomeRelay(u);if(RELAY.some(x=>x[1]===u||x[0]===n)||fermo)return;mem('relayBuoni',[...(mem('relayBuoni')||[]).filter(x=>x[1]!==u),[n,u,Date.now()]]);RELAY.push([n,u]);const c=new Canale(n,u);canali.push(c);c.vivi();nota(`relay ${n}: aggiunto`)}
// Ordine: i comuni, mescolati a ogni giro perche' il primo della lista non riceva tutto il traffico; poi quelli degli amici; poi gli indirizzi noti.
function daProvare(mano,largo,trovati=[]){const es=mem('relayEsiti')||{},visti=new Set(RELAY.map(x=>x[1])),l=[];const metti=(che,q)=>{for(const u of q){if(visti.has(u)||!posto(che))continue;visti.add(u);const e=es[u];if(mano||!e||Date.now()>=(e.dopo??(COMUNI.includes(u)?0:e.t+7*GIORNO*1000)))l.push({u,che})}};
  metti('comune',COMUNI.map(u=>[Math.random(),u]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]));metti('amico',mem('relayAmici')||[]);if(largo)metti('altro',[...(mem('relayBuoni')||[]).map(x=>x[1]),...CANDIDATI,...trovati]);return l}
// Dopo un insuccesso si aspetta sempre di piu', con tempi diversi da telefono a telefono. Un rifiuto chiaro pesa piu' di un silenzio.
function segnaR(u,x){const es=mem('relayEsiti')||{},f=x.ok?0:(es[u]?.f||0)+1,ore=x.ok?0:Math.min(168,(COMUNI.includes(u)?(x.incerto?1:12):x.incerto?12:168)*2**(f-1));es[u]={t:Date.now(),x:x.ok?'buono':x.no,f,dopo:Date.now()+ore*36e5*(.8+.4*Math.random())};mem('relayEsiti',es)}
async function cercaRelay(come){const mano=come==='mano',b=$('#provaRelay');if(cercando){ancoraR=true;return}if(fermo||!io||document.hidden||inChiamata()||prova&&!prova.fine)return;const soli=()=>!canali.some(c=>c.pronto),daSolo=soli();
  const largo=mano||daSolo||Date.now()-(mem('relayCerca')||0)>GIORNO*1000;if(!mano&&(Date.now()<prossimoGiro||!daProvare(false,largo).length&&!(largo&&!daSolo&&posto('altro'))))return;
  cercando=true;ancoraR=false;b.disabled=true;b.textContent='Cerco altri relay…';let luce2,fatti=0,vivo=false;const incerti=[];try{if(mano)luce2=await navigator.wakeLock?.request('screen')}catch{}
  try{const c=await tor();if(daSolo)for(let i=0;i<secR('respiro',15)/500&&soli();i++)await dorme(500);if(daSolo&&!mano&&!soli())return;
    let trovati=[];if(largo&&!soli()){mem('relayCerca',Date.now());if(posto('altro'))trovati=await scopriRelay(c)}const q=daProvare(mano,largo,trovati),tot=q.length;if(tot)nota(`cerco altri relay: ${tot} indirizzi da provare`);
    const mostra=()=>b.textContent=`Provati ${fatti} di ${tot}, in uso ${RELAY.length-BASE.length}`;mostra();
    await Promise.all((mano?[0,1,2]:[0,1]).map(async()=>{for(let v;!fermo&&!inChiamata()&&!(document.hidden&&!mano)&&(v=q.shift());){if(!posto(v.che))continue;let x;
        for(let g=0;g<2&&!x;g++)try{x=await provaRelay(c,v.u)}catch(e){const m=errore(e);if(/404/.test(m))x={no:'spento'};else if(g)x={no:breve(m),incerto:true};else await dorme(1000+Math.random()*2000)}
        fatti++;if(!x.incerto)vivo=true;if(x.ok){segnaR(v.u,x);if(posto(v.che))adottaRelay(v.u)}else{nota(`relay ${nomeRelay(v.u)}: ${x.no}`);x.incerto?incerti.push([v.u,x]):segnaR(v.u,x)}mostra()}}));
    // Se non ha risposto nessuno il guasto e' del telefono o di Tor: non si da' la colpa ai relay.
    if(vivo||!soli())incerti.forEach(y=>segnaR(...y));else if(incerti.length)nota('nessuno risponde: la colpa è del collegamento, non dei relay');
    if(tot)nota(`cerca dei relay: provati ${fatti}, in uso ${RELAY.length-BASE.length}`);spedisciTutto()}
  catch(e){nota('cerca dei relay: '+errore(e))}
  finally{cercando=false;b.disabled=false;luce2?.release().catch(()=>{});const su=RELAY.length-BASE.length;b.textContent=mano?`Fatto: ${su} in uso`:'Cerca altri relay';pausaGiro=soli()&&!vivo?Math.min(900000,pausaGiro*2):60000;prossimoGiro=Date.now()+(ancoraR?0:pausaGiro*(.8+.4*Math.random()));prima();stato()}}
$('#provaRelay').onclick=$('#primaCerca').onclick=()=>cercaRelay('mano');
// Collegarsi non vuol dire essere trovabili: la propria scheda si rilegge con un collegamento nuovo. Se il relay l'ha persa, la si rimette.
let rileggendo=false;async function rileggi(){if(rileggendo||fermo||!io?.ind||document.hidden||inChiamata())return;const R=mem('riletta')||{},c=canali.find(c=>{const p=mem('numero_'+c.n);return c.pronto&&p&&Date.now()-p>secR('rileggi',20)&&!((R[c.n]||0)>p&&Date.now()-R[c.n]<GIORNO*1000)&&Date.now()>(c.rileggiDopo||0)});if(!c)return;rileggendo=true;c.rileggiDopo=Date.now()+600000;
  try{let vista=false;const fine=await dialogo(await tor(),c.u,async(w,leggi)=>{await w.send(JSON.stringify(['REQ','y',{kinds:[KIND],authors:[io.k],'#t':[io.ind.t],limit:3}]));return leggi(j=>{if(j[0]==='EVENT'&&j[2]?.tags?.some(t=>t[1]===io.ind.t))vista=true;if(j[0]==='EOSE')return 1;if(j[0]==='CLOSED')return 0})});
    const v=mem('riletta')||{};if(vista){v[c.n]=Date.now();mem('riletta',v);nota('il tuo numero è stato riletto su '+c.n)}else if(fine){delete v[c.n];mem('riletta',v);c.rileggiDopo=Date.now()+3600000;mem('numero_'+c.n,null);nota(`relay ${c.n}: ha perso il tuo numero, lo rimetto`);c.svuota()}}catch{}finally{rileggendo=false}}
const QUATTRO=[BASE[1][0],...COMUNI.map(nomeRelay)],riletti=()=>{const v=mem('riletta')||{};return QUATTRO.filter(n=>Date.now()-(v[n]||0)<2*GIORNO*1000).length};
setInterval(()=>{const n=canali.filter(c=>c.pronto),t=riletti();$('#relayStato').textContent=(n.length?`${n.length===1?'Un relay collegato':n.length+' relay collegati'}: ${n.map(c=>c.n+(c.senzaPresenza?' (solo messaggi)':'')).join(', ')}`:'Nessun relay collegato')+`. Il tuo numero è stato riletto su ${t} dei 4 relay comuni.`;if(!io||fermo)return;
  if(n.length){soloDa=0;dalCollegamento||=Date.now();rileggi();if(Date.now()-dalCollegamento>secR('cercadopo',45))cercaRelay()}else{dalCollegamento=0;soloDa||=Date.now();if(Date.now()-soloDa>secR('solidopo',20))cercaRelay()}},2000);
$('#apriDiario').onclick=()=>{if(!history.state?.chat)history.pushState({chat:1},'');$('#diario').hidden=false};$('#x').onclick=$('#x2').onclick=$('#x3').onclick=$('#x4').onclick=()=>{if(history.state?.chat)history.back();else $('#diario').hidden=$('#nuovo').hidden=$('#rimettiBox').hidden=$('#cassa').hidden=true};
$('#aggiungi').onclick=()=>{if(!history.state?.chat)history.pushState({chat:1},'');$('#esito').textContent='';$('#suo').value='';$('#nuovo').hidden=false;$('#suo').focus()};
$('#cerca').onsubmit=async e=>{e.preventDefault();$('#esito').textContent='Un momento…';const t=await aggiungi($('#suo').value);$('#esito').textContent=t;if(!t)$('#x2').click()};
const mostraMe=()=>{$('#nome').textContent='Tu: '+io.n;$('#numero').textContent=$('#mioNumero').textContent=io.num||'…'};
// Il tasto Indietro di Android torna ai contatti invece di chiudere la finestra.
addEventListener('popstate',()=>{if(pg&&pg.id&&!$('#gruppo').hidden){chiudiPg();disegna();return}chiudiPg();$('#diario').hidden=$('#nuovo').hidden=$('#rimettiBox').hidden=$('#cassa').hidden=$('#scegli').hidden=$('#vicini').hidden=true;if(!prova||prova.fine)$('#lab').hidden=true;aperto=null;disegna()});// Togliere un contatto lo nasconde soltanto qui. Se scrive di nuovo, ricompare.
$('#togli').onclick=()=>{if(gruppoDi(aperto)){history.pushState({chat:1,info:1},'');return apriPg({id:gruppoDi(aperto).id})}if(!sicuro){sicuro=1;$('#togli').textContent='Sicuro?';timerTogli=setTimeout(nonSicuro,4000);return}nonSicuro();mem('tolti',[...new Set([...tolti(),aperto])]);nota('contatto tolto dalla lista');$('#indietro').click()};
$('#indietro').onclick=()=>{if(history.state?.chat)history.back();else{aperto=null;disegna()}};$('#usaQui').onclick=()=>location.reload();
$('#testo').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(hover:hover)').matches){e.preventDefault();$('#modulo').requestSubmit()}};
// Un messaggio parte sempre da qui, anche quello che dice della chiamata senza risposta.
function scrivi(g,t){const y={con:g.k,t:t.slice(0,2000),o:Date.now(),su:{}};y.id=interno(y).id;msg.push(y);if(!salva()){msg.pop();stato();return false}nota('messaggio scritto a '+g.n);spedisciTutto();return true}
$('#modulo').onsubmit=e=>{e.preventDefault();const t=$('#testo').value.trim(),g=gente[aperto],G=gruppoDi(aperto);if(!t||!(G?scriviG(G,t):g&&scrivi(g,t)))return;suono('invio');$('#testo').value='';tieni();vistaV();disegna()};
/* ---------- gruppi ----------
   Nessuno tiene il gruppo al posto degli altri. Chi lo amministra firma la carta del gruppo (nome, foto, membri) e la manda a ognuno; i messaggi partono da chi scrive,
   una busta cifrata per ogni membro, come nelle chat a due. Per i relay sono buste qualunque: non sanno che c'e' un gruppo, ne' chi ne fa parte.
   Posta interna: 23 carta, 24 risposta (entro o esco), 25 messaggio, 26 ricevuta, 27 foto, 28 ordine di chi ha i poteri. Tutto cio' che parte si ripete finche' non arriva la ricevuta. */
const SOCI=20,FOTO=/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/,gruppoDi=con=>typeof con==='string'&&con.startsWith('g:')?gruppi[con.slice(2)]:undefined,vivoG=G=>G?.mio==='si'||G?.mio==='fuori',capo=G=>G.am===io.k&&G.mio==='si',imprF=f=>hex(sha256(T(f))),altriSoci=G=>Object.values(G.m).filter(s=>s.k!==io.k),dentroG=G=>altriSoci(G).filter(s=>s.s);
const eventoG=e=>finalizeEvent({kind:e.kind,created_at:e.t,tags:e.tags||[],content:e.x},daHex(io.s)),eventoM=y=>eventoG({kind:25,t:Math.floor(y.o/1000),x:y.t,tags:[['g',y.con.slice(2)],['ms',String(y.o)]]});
const annota=(G,t)=>msg.push({id:hex(crypto.getRandomValues(new Uint8Array(16))),con:'g:'+G.id,t,o:Date.now(),r:Date.now(),da:1,v:1,sys:1,ric:{x:1}});
// Una casella per ogni cosa da dire: la carta nuova prende il posto della vecchia non ancora consegnata.
function imbuca(ch,kind,o,chi){const a={};for(const{k,c}of chi)if(k!==io.k)a[k]={c,su:{}};if(!Object.keys(a).length){delete posta[ch];return}const e={kind,t:Math.floor(Date.now()/1000),x:JSON.stringify(o),a};e.id=eventoG(e).id;posta[ch]=e;for(const k in a)buste.delete('p'+e.id+k)}
function spargi(G){G.v=Math.max(Date.now(),G.v+1);imbuca('c'+G.id,23,{g:G.id,v:G.v,n:G.n,fh:G.fh||'',fv:G.fv||0,am:G.am,m:Object.values(G.m).map(({k,n,c,i,s,op,z,zt})=>({k,n,c,i,s,...(op?{op}:{}),...(zt?{z,zt}:{})}))},altriSoci(G))}
function spargiFoto(G,chi){if(!G.f)return;const p=posta['f'+G.id],x=JSON.stringify({g:G.id,v:G.fv,f:G.f});if(p?.x!==x)return imbuca('f'+G.id,27,{g:G.id,v:G.fv,f:G.f},chi);for(const{k,c}of chi)if(!p.a[k]){p.a[k]={c,su:{}};buste.delete('p'+p.id+k)}} // busta nuova: quella di prima potrebbe averla gia' vista e scartata
const mettiFoto=(G,f)=>{G.f=f;G.fh=imprF(f);G.fv=Math.max(Date.now(),(G.fv||0)+1)},io_=()=>({k:io.k,n:io.n,c:io.c,i:1,s:1}),amiciVeri=()=>Object.values(gente).filter(g=>g.pr&&!tolti().includes(g.k)).sort((a,b)=>a.n.localeCompare(b.n));
function creaGruppo(n,f,chi){const G={id:hex(crypto.getRandomValues(new Uint8Array(16))),n,v:0,am:io.k,mio:'si',i:1,m:{[io.k]:io_()}};if(f)mettiFoto(G,f);gruppi[G.id]=G;annota(G,'Hai creato il gruppo');invitaIn(G,chi);nota('gruppo creato: '+n);return G}
function invitaIn(G,chi){for(const k of chi){const g=gente[k];if(!g||G.m[k]||Object.keys(G.m).length>=SOCI)continue;G.m[k]={k,n:g.n,c:g.c,i:Date.now(),s:0};delete posta['x'+G.id+k];annota(G,'Hai invitato '+g.n)}spargi(G);spargiFoto(G,altriSoci(G).filter(s=>chi.includes(s.k)));cambiato()}
// Chi esce non deve piu' ricevere niente, e i messaggi non aspettano piu' la sua ricevuta.
function smettiCon(G,k){for(const q of msg)if(q.con==='g:'+G.id&&q.a?.[k]&&!q.letto){delete q.a[k];q.tot--;if(!Object.keys(q.a).length)q.letto=Date.now()}for(const ch of['c','f']){const p=posta[ch+G.id];if(p?.a[k]){delete p.a[k];if(!Object.keys(p.a).length)delete posta[ch+G.id]}}}
const fuoriG=(G,s)=>imbuca('x'+G.id+s.k,23,{g:G.id,v:Date.now(),fuori:1},[s]);
function togliSocio(G,k){const s=G.m[k];if(!s||!capo(G)||k===io.k)return;delete G.m[k];smettiCon(G,k);annota(G,s.s?'Hai tolto '+s.n:'Hai ritirato l’invito a '+s.n);spargi(G);fuoriG(G,s);cambiato()}
/* I poteri, come su IRC. Il fondatore non si tocca e da' o toglie i poteri. Chi li ha caccia o silenzia chi non li ha.
   Non c'e' un server che li faccia valere: l'ordine e' firmato e ogni telefono controlla da se' che chi lo da' possa darlo. Vale subito, anche col fondatore spento;
   quando il fondatore lo riceve lo scrive nella carta. Finche' la carta non lo dice, l'ordine si riapplica sopra ogni carta nuova. */
const potente=(G,k)=>k===G.am||!!G.m[k]?.op,puoSu=(G,k)=>G.mio==='si'&&k!==io.k&&k!==G.am&&!!G.m[k]&&(capo(G)||potente(G,io.k)&&!G.m[k].op);
function esegui(m,am,o){const s=m[o.k];if(!m[o.da]?.op||!m[o.da].s||!s||s.i!==o.i||s.op||o.k===am)return false;if(o.che==='via'){delete m[o.k];return true}if(!(o.t>(s.zt||0)))return false;s.z=o.che==='zitto'?1:0;s.zt=o.t;return true}
function ordina(G,che,k){if(!puoSu(G,k))return;const s=G.m[k];if(capo(G)){if(che==='via')return togliSocio(G,k);if(s.op)return;s.z=che==='zitto'?1:0;s.zt=Math.max(Date.now(),(s.zt||0)+1);annota(G,che==='zitto'?'Hai silenziato '+s.n:'Hai ridato la parola a '+s.n);spargi(G);return cambiato()}
  const chi=dentroG(G).concat(s.s?[]:[s]),o={g:G.id,v:G.v,che,k,i:s.i,t:Math.max(Date.now(),(s.zt||0)+1)};if(!esegui(G.m,G.am,{...o,da:io.k}))return;(G.ord??=[]).push({...o,da:io.k});if(che==='via'){smettiCon(G,k);G.ex=[...(G.ex||[]),k].slice(-60)}
  annota(G,({via:'Hai cacciato ',zitto:'Hai silenziato ',parla:'Hai ridato la parola a '})[che]+s.n);imbuca('o'+G.id+k,28,o,chi);cambiato()}
function poteri(G,k,si){const s=G.m[k];if(!capo(G)||!s?.s||k===io.k)return;if(si){s.op=1;if(s.z){s.z=0;s.zt=Math.max(Date.now(),s.zt+1)}}else delete s.op;annota(G,si?'Hai dato i poteri a '+s.n:'Hai tolto i poteri a '+s.n);spargi(G);cambiato()}
function ordineG(x,o,G,ricevuto){const di=x.pubkey;if(!['via','zitto','parla'].includes(o.che)||!H(o.k)||!(o.t>0&&o.t<9e12)||!(o.v>0))return true;if(!G)return false;if(G.mio!=='si')return ricevuto();if(o.v>G.v)return false;
  const s=G.m[o.k],da=G.m[di],q={k:o.k,i:o.i,t:o.t,che:o.che,da:di};if(!esegui(G.m,G.am,q))return ricevuto();const io_c=o.k===io.k;
  if(io_c&&o.che==='via'){G.m[io.k]=s;G.mio='fuori';for(const ch of['c','f','r'])delete posta[ch+G.id];annota(G,da.n+' ti ha cacciato dal gruppo');return ricevuto()}
  annota(G,o.che==='via'?`${da.n} ha cacciato ${s.n}`:o.che==='zitto'?(io_c?da.n+' ti ha silenziato':`${da.n} ha silenziato ${s.n}`):io_c?da.n+' ti ha ridato la parola':`${da.n} ha ridato la parola a ${s.n}`);
  if(o.che==='via'){smettiCon(G,o.k);G.ex=[...(G.ex||[]),o.k].slice(-60)}if(capo(G)){spargi(G);if(o.che==='via')fuoriG(G,s)}else(G.ord??=[]).push(q);return ricevuto()}
const rispondiG=(G,r,chi)=>imbuca('r'+G.id,24,{g:G.id,i:G.i,r,c:io.c},chi);
function entraInG(G){G.mio='si';G.m[io.k]={...G.m[io.k],s:1};annota(G,'Ora sei nel gruppo');rispondiG(G,1,[G.m[G.am]]);nota('entrato nel gruppo '+G.n);cambiato()}
function rifiutaG(G){G.mio='no';rispondiG(G,0,[G.m[G.am]]);cambiato()}
// Se esce chi amministra, il posto passa a chi ha i poteri, o a chi e' dentro da piu' tempo. Se non c'e' nessuno, il gruppo si scioglie.
function esciDaG(G){const l=altriSoci(G);if(G.mio==='si'){if(capo(G)){const e=dentroG(G).sort((a,b)=>(b.op||0)-(a.op||0)||a.i-b.i)[0];delete G.m[io.k];if(e){G.am=e.k;delete e.op;e.z=0;spargi(G)}else{delete posta['c'+G.id];delete posta['f'+G.id];for(const s of l)fuoriG(G,s)}}else rispondiG(G,0,l)}
  G.mio='no';msg=msg.filter(q=>q.con!=='g:'+G.id||q.a&&!q.letto);delete bozze['g:'+G.id];mem('bozze',bozze);nota('uscito dal gruppo '+G.n);cambiato()}
function confermaG(id,k,c){if(!/^[0-9a-f]{32}$/.test(c||''))return;conf[id+k]={id,k,c,t:Date.now(),ric:{}};buste.delete('k'+id+k)}
// Restituisce false se la busta va tenuta da parte: parla di un gruppo, di una carta o di una foto non ancora arrivati.
function arrivaG(x,via){const di=x.pubkey;
  if(x.kind===26){for(const q of msg)if(q.id===x.content&&q.a?.[di]&&!q.letto){delete q.a[di];if(!Object.keys(q.a).length){q.letto=Date.now();nota('messaggio di gruppo consegnato a tutti')}}for(const ch in posta)if(posta[ch].id===x.content&&posta[ch].a[di]){delete posta[ch].a[di];if(!Object.keys(posta[ch].a).length)delete posta[ch]}return true}
  let o;if(x.kind===25)o={g:x.tags.find(t=>t[0]==='g')?.[1]};else try{o=JSON.parse(x.content)}catch{return true}if(!/^[0-9a-f]{32}$/.test(o?.g))return true;
  const G=Object.hasOwn(gruppi,o.g)?gruppi[o.g]:undefined,c=G?.m[di]?.c||gente[di]?.c,ricevuto=(d=c)=>{confermaG(x.id,di,d);return true};
  if(x.kind===23)return cartaG(x,o,G,ricevuto);
  if(x.kind===24){if(!G)return ricevuto(o.c);const s=G.m[di];if(!s||s.i!==o.i)return ricevuto(s?.c||o.c);
    if(o.r){if(capo(G)&&!s.s){s.s=1;annota(G,'Ora c’è anche '+s.n);suono('entra');spargi(G)}}
    else if(di!==G.am){delete G.m[di];smettiCon(G,di);if(G.mio==='si')annota(G,s.n+(s.s?' ha lasciato il gruppo':' non vuole entrare nel gruppo'));if(capo(G))spargi(G)}return ricevuto(s.c)}
  if(x.kind===28)return ordineG(x,o,G,ricevuto);
  if(!G)return false;
  if(x.kind===27){if(typeof o.f!=='string'||o.f.length>24000||!FOTO.test(o.f)||o.v<G.fv)return ricevuto();if(imprF(o.f)!==G.fh)return false;G.f=o.f;return ricevuto()}
  if(G.mio==='no'){if(c)imbuca('n'+G.id+di,24,{g:G.id,i:G.i,r:0,c:io.c},[{k:di,c}]);return ricevuto()}
  if(G.mio==='fuori'||G.ex?.includes(di))return ricevuto();const s=G.m[di];if(G.mio==='inv'||!s?.s)return false;
  if(msg.some(q=>q.id===x.id))return ricevuto();
  const ms=+x.tags.find(t=>t[0]==='ms')?.[1];if(s.z&&!((ms||0)<s.zt&&Date.now()-s.zt<7*GIORNO*1000))return ricevuto(); // chi e' in silenzio non si sente; cio' che aveva scritto prima si'
  const q={id:x.id,con:'g:'+G.id,k:di,n:s.n,t:x.content.slice(0,2000),o:ms>0&&ms<9e12?ms:x.created_at*1000,r:Date.now(),da:1,via,ric:{x:1}};msg.push(q);
  suono('arrivo');nota(`MESSAGGIO nel gruppo ${G.n} da ${s.n} via ${via}`);return ricevuto()}
function cartaG(x,o,G,ricevuto){const di=x.pubkey,morto=G&&(G.mio==='no'||G.mio==='fuori');if(!(o.v>0&&o.v<9e12))return true;
  const esco=()=>{if(G.mio==='si')annota(G,'Non fai più parte di questo gruppo');G.mio=G.mio==='si'?'fuori':G.mio==='inv'?'no':G.mio;G.v=o.v;for(const ch of['c','f','r'])delete posta[ch+G.id]};
  if(o.fuori){if(G&&di===G.am&&o.v>G.v)esco();return ricevuto()}
  if(typeof o.n!=='string'||!o.n.trim()||!Array.isArray(o.m)||!o.m.length||o.m.length>SOCI||!o.m.every(s=>s&&buona(s)&&s.i>0))return true;
  const m=Object.fromEntries(o.m.map(s=>[s.k,{k:s.k,n:s.n.trim().slice(0,30),c:s.c,i:s.i,s:s.s?1:0,...(s.op&&s.k!==o.am?{op:1}:{}),...(s.zt>0&&s.zt<9e12?{z:s.z?1:0,zt:s.zt}:{})}])),me=m[io.k],amico=gente[di]?.pr&&!tolti().includes(di);if(!m[o.am]?.s)return true;
  const dati={n:o.n.trim().slice(0,40),v:o.v,am:o.am,m,fh:H(o.fh)?o.fh:'',fv:+o.fv||0};
  if(!G||morto){if(G&&(!me||me.i<=G.i))return ricevuto();if(!me||!amico||o.am!==di||Object.values(gruppi).filter(z=>z.mio==='inv').length>=30)return ricevuto(m[di]?.c);
    for(const ch of['r','c','f'])delete posta[ch+o.g];gruppi[o.g]={id:o.g,mio:'inv',i:me.i,da:di,...dati,...(G?.f&&G.fh===dati.fh?{f:G.f}:{})};suono('arrivo');$('#gente').parentElement.scrollTop=0;nota(`${gente[di].n} ti invita nel gruppo ${dati.n}`);return ricevuto(m[di]?.c)}
  if(o.v<=G.v)return ricevuto();if(di!==G.am)return false; // la carta di chi amministra da adesso arriva dopo quella che gli passa il posto
  if(!me){esco();return ricevuto()}
  G.ord=(G.ord||[]).sort((a,b)=>a.t-b.t).filter(q=>esegui(m,o.am,q));
  const era=G.m,nuovoCapo=o.am!==G.am;if(G.mio==='si'){me.s=1;for(const s of Object.values(m))if(s.s&&!era[s.k]?.s)annota(G,'Ora c’è anche '+s.n);for(const s of Object.values(era))if(!m[s.k]&&s.s)annota(G,s.n+' non è più nel gruppo');if(G.n!==dati.n)annota(G,`Il gruppo ora si chiama «${dati.n}»`);if(nuovoCapo)annota(G,o.am===io.k?'Ora il fondatore sei tu':`Ora il fondatore è ${m[o.am].n}`);
    for(const s of Object.values(m)){const e=era[s.k],tu=s.k===io.k;if(!e?.s||!s.s)continue;if(!!e.op!==!!s.op&&s.k!==o.am)annota(G,s.op?(tu?'Ora hai i poteri: da «Info» puoi cacciare e silenziare':s.n+' ora ha i poteri'):tu?'Non hai più i poteri':s.n+' non ha più i poteri');if(!!e.z!==!!s.z&&!s.op)annota(G,s.z?(tu?'Il fondatore ti ha silenziato':'Il fondatore ha silenziato '+s.n):tu?'Puoi scrivere di nuovo':s.n+' può scrivere di nuovo')}}
  const via=Object.keys(era).filter(k=>!m[k]);G.ex=[...new Set([...(G.ex||[]),...via])].filter(k=>!m[k]).slice(-60);const entrato=o.m.find(s=>s.k===io.k).s;for(const k of via)smettiCon(G,k);
  if(G.fh!==dati.fh)delete G.f;Object.assign(G,dati);const altroInvito=me.i!==G.i;G.i=me.i;if(G.mio==='si'&&(nuovoCapo||altroInvito)&&!entrato&&o.am!==io.k)rispondiG(G,1,[m[o.am]]);if(capo(G)){delete posta['r'+G.id];spargi(G);spargiFoto(G,altriSoci(G).filter(s=>!s.s))}return ricevuto(m[di]?.c||era[di]?.c)}
function lavoriG(n,l){const per=(id,che,a,crea,vivo,dopo)=>{for(const k in a){const serve=()=>vivo()&&!!a[k]&&!(Date.now()-(a[k].su[n]||0)<RINNOVO);if(serve())l.push({id:id+k,che,serve,ev:()=>imbusta(id+k,()=>perLui({k,c:a[k].c},crea())),fatto(ev){if(a[k])a[k].su[n]=ev.created_at*1000;salva();dopo?.()}})}};
  for(const z in conf){const q=conf[z],serve=()=>conf[z]===q&&!q.ric[n];if(fatto(q.ric)&&(Date.now()-q.t>2*GIORNO*1000||RELAY.every(r=>q.ric[r[0]]))){delete conf[z];continue}if(serve())l.push({id:'k'+z,che:'conferma di gruppo',serve,ev:()=>imbusta('k'+z,()=>perLui({k:q.k,c:q.c},eventoG({kind:26,t:Math.floor(Date.now()/1000),x:q.id}))),fatto(){q.ric[n]=Date.now();salva()}})}
  for(const y of msg)if(y.a&&!y.letto)per('g'+y.id,'messaggio di gruppo',y.a,()=>eventoM(y),()=>!y.letto,disegna);
  for(const ch of Object.keys(posta).sort((a,b)=>(a[0]==='f')-(b[0]==='f'))){const p=posta[ch];per('p'+p.id,'posta di gruppo',p.a,()=>eventoG(p),()=>posta[ch]===p)}}
function scriviG(G,t){const chi=dentroG(G);if(G.mio!=='si'||!chi.length||G.m[io.k]?.z)return false;const y={con:'g:'+G.id,t:t.slice(0,2000),o:Date.now(),a:Object.fromEntries(chi.map(s=>[s.k,{c:s.c,su:{}}])),tot:chi.length,su:{}};y.id=eventoM(y).id;msg.push(y);if(!salva()){msg.pop();stato();return false}nota('messaggio scritto nel gruppo '+G.n);spedisciTutto();return true}
const diceG=y=>{const l=Object.values(y.a||{}),d=y.tot-l.length,p=d?`Consegnato a ${d} di ${y.tot}`:'';return y.letto?'Consegnato a tutti':l.every(z=>fatto(z.su))?p||'Copie cifrate sul relay, puoi chiudere':(p?p+'. ':'')+'Sto ancora spedendo, non chiudere'};
/* schermo dei gruppi */
const sagoma='<svg class="fg" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="#2f5d50"/><g fill="#cfe3da"><circle cx="16" cy="19" r="6"/><path d="M5 38c0-8 5-12 11-12s11 4 11 12z"/></g><g fill="#fbfaf4"><circle cx="31" cy="17" r="7"/><path d="M18 40c0-9 6-14 13-14s13 5 13 14z"/></g></svg>';
const figura=f=>{if(f){const i=new Image();i.src=f;i.alt='';i.className='fg';return i}const d=document.createElement('template');d.innerHTML=sagoma;return d.content.firstChild},nomi=(G,q=dentroG(G))=>[...(G.mio==='si'?['Tu']:[]),...q.map(s=>s.n)].join(', ');
const nuoviG=G=>msg.filter(q=>q.con==='g:'+G.id&&q.da&&!q.v).length,elencoG=()=>Object.values(gruppi).filter(vivoG).sort((a,b)=>a.n.localeCompare(b.n));
function apriG(G){history[history.state?.chat?'replaceState':'pushState']({chat:1},'');aperto='g:'+G.id;disegna();if(matchMedia('(min-width:720px)').matches)$('#testo').focus()}
const rigaG=G=>{const n=nuoviG(G),b=nodo('button','','riga'+(n?' nuovo':'')+(aperto==='g:'+G.id?' qui':'')),no=nodo('span',G.n,'no'),q=dentroG(G),i=altriSoci(G).length-q.length;no.append(nodo('small',G.mio==='fuori'?'non ne fai più parte':q.length?nomi(G,q):i===1?'1 invitato, aspetto che entri':i?i+' invitati, aspetto che entrino':'ci sei solo tu'));b.append(figura(G.f),no);if(n)b.append(busta_());b.onclick=()=>apriG(G);return b};
function chatG(G){const box=$('#msg'),basso=box.scrollHeight-box.scrollTop-box.clientHeight<60||box.dataset.k!==aperto,q=dentroG(G);let c=0;$('#conChi').textContent=G.n;$('#suoNumero').textContent=G.mio==='fuori'?'Non ne fai più parte':nomi(G,q);$('#chiama').hidden=true;$('#etichetta').textContent=G.mio==='fuori'?'Non puoi più scrivere qui':G.m[io.k]?.z?'Sei in silenzio: qui puoi solo leggere':q.length?'Messaggio per il gruppo':'Potrai scrivere appena entra qualcuno';
  const mm=msg.filter(q=>q.con===aperto).sort((a,b)=>quando(a)-quando(b)).map(y=>{if(y.da&&!y.v&&!document.hidden){y.v=1;c=1}if(y.sys)return nodo('p',y.t+' · '+ora(y.o),'sys');const p=nodo('p','',y.da?'suo':'mio'),b=nodo('b',(potente(G,y.da?y.k:io.k)?'@':'')+(y.da?y.n:io.n)+' ('+ora(y.o)+')');if(y.da)b.style.color=TINTE[parseInt(y.k.slice(0,4),16)%TINTE.length];p.append(b,nodo('span',y.t));if(!y.da)p.append(nodo('small',diceG(y)));return p});
  box.replaceChildren(...mm);box.dataset.k=aperto;if(basso)box.scrollTop=1e9;return c}
const TINTE=['#9c3322','#6b3fa0','#2f6b2f','#8a5a00','#a0306b','#1f6a73'];
// Foto: si ritaglia il quadrato al centro e si riduce finche' sta in una busta. Ridisegnandola spariscono anche luogo e data dello scatto.
async function riduci(file){const b=await createImageBitmap(file),l=Math.min(b.width,b.height);for(const[d,q]of[[256,.7],[224,.6],[192,.6],[160,.5],[128,.5],[96,.4]]){const c=document.createElement('canvas');c.width=c.height=d;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d,d);x.imageSmoothingQuality='high';x.drawImage(b,(b.width-l)/2,(b.height-l)/2,l,l,0,0,d,d);const u=c.toDataURL('image/jpeg',q);if(u.length<=16000&&FOTO.test(u))return u}throw Error('foto troppo grande')}
let pg=null,numeriG={};const numeroG=k=>gente[k]?.num||numeriG[k];
function apriPg(p){pg={scelti:new Set(),...p};$('#gruppo').hidden=false;const G=gruppi[pg.id];$('#gruppoNome').value=G?.n||'';$('#gruppoEsito').textContent='';delete $('#gruppoGente').dataset.f;vistaPg();$('#gruppoDentro').scrollTop=0;
  if(G)(async()=>{for(const s of altriSoci(G))if(!numeroG(s.k)&&pg?.id===G.id){numeriG[s.k]=await numeroDi(s.k).catch(()=>'');vistaPg()}})()}
const chiudiPg=()=>{$('#gruppo').hidden=true;pg=null};
function vistaPg(){if(!pg||$('#gruppo').hidden)return;const G=gruppi[pg.id];if(pg.id&&!vivoG(G))return chiudiPg();const mioG=!G||capo(G),f=G?G.f:pg.f,am=amiciVeri(),inv=am.filter(g=>!G?.m[g.k]),posti=SOCI-(G?Object.keys(G.m).length:1);for(const k of pg.scelti)if(!inv.some(g=>g.k===k))pg.scelti.delete(k);
  $('#gruppoTit').textContent=G?'Il gruppo':'Nuovo gruppo';$('#gruppoFoto').disabled=!mioG;$('#gruppoNome').readOnly=!mioG;$('#gruppoRinomina').hidden=!G||!mioG;$('#gruppoEsci').hidden=!G;if(!pg.sicuro)$('#gruppoEsci').textContent=G?.mio==='fuori'?'Togli dalla lista':'Esci dal gruppo';
  $('#gruppoFatto').hidden=!mioG||!inv.length;$('#gruppoFatto').textContent=(G?'Invita':'Crea e invita')+(pg.scelti.size?` (${pg.scelti.size})`:'');
  const firma=JSON.stringify([pg.id,f?.length,G?.fh,G?.m,G?.mio,mioG,am.map(g=>[g.k,g.n,vivi[g.k]?.w]),[...pg.scelti],numeriG,Object.keys(cerco),pg.via]);if($('#gruppoGente').dataset.f===firma)return;$('#gruppoGente').dataset.f=firma;
  $('#gruppoFoto').replaceChildren(figura(f),...(mioG?[nodo('span',f?'Cambia la foto':'Metti una foto')]:[]));
  const soci=G?Object.values(G.m).sort((a,b)=>b.s-a.s||a.i-b.i).map(s=>{const d=nodo('div','','socio'),n=nodo('p',s.k===io.k?s.n+' (tu)':s.n),num=s.k===io.k?io.num:numeroG(s.k);n.append(nodo('small',num||'…','uin'));const st=[s.k===G.am?'fondatore':s.op?'ha i poteri':!s.s?'non ha ancora risposto all’invito':'',s.z?'in silenzio':''].filter(Boolean).join(', ');if(st)n.append(nodo('small',st));if(vivi[s.k]?.w<(s.s?'057':'056'))n.append(nodo('small','ha una versione vecchia: deve premere «Aggiorna»'));d.append(n);
    const z=(t,fn,x=d)=>{const b=nodo('button',t);b.setAttribute('aria-label',t+' '+s.n);b.onclick=fn;x.append(b)};if(s.k!==io.k&&G.mio==='si'){if(!gente[s.k]&&num&&!cerco[num])z('Aggiungi',()=>{aggiungi(num);vistaPg()});const q=nodo('div','','poteri');
      if(mioG&&s.s)z(s.op?'Togli i poteri':'Dai i poteri',()=>poteri(G,s.k,!s.op),q);if(puoSu(G,s.k)){if(s.s&&!s.op)z(s.z?'Ridai la parola':'Silenzia',()=>ordina(G,s.z?'parla':'zitto',s.k),q);z(pg.via===s.k?'Sicuro?':s.s?'Caccia':'Ritira l’invito',()=>{if(pg.via!==s.k){pg.via=s.k;return vistaPg()}pg.via=null;ordina(G,'via',s.k)},q)}if(q.children.length)d.append(q)}return d}):[];
  const scelte=mioG?inv.map(g=>{const l=nodo('label','','socio'),b=document.createElement('input'),n=nodo('p',g.n);b.type='checkbox';b.checked=pg.scelti.has(g.k);b.onchange=()=>{b.checked&&pg.scelti.size<posti?pg.scelti.add(g.k):pg.scelti.delete(g.k);$('#gruppoEsito').textContent=b.checked&&!pg.scelti.has(g.k)?`In un gruppo si sta al massimo in ${SOCI}.`:'';vistaPg()};n.append(nodo('small',g.num||'','uin'));if(vivi[g.k]?.w<'056')n.append(nodo('small','ha una versione vecchia: deve premere «Aggiorna»'));l.append(b,n);return l}):[];
  $('#gruppoGente').replaceChildren(...(soci.length?[nodo('p','Chi c’è','gr'),...soci]:[]),...(mioG?[nodo('p',G?'Invita altri amici':'Chi vuoi invitare?','gr'),...(scelte.length?scelte:[nodo('p',am.length?'I tuoi amici ci sono già tutti.':'Prima aggiungi un amico: può entrare chi ti ha accettato.','vuotoG')])]:[]))}
$('#nuovoGruppo').onclick=()=>{if(!history.state?.chat)history.pushState({chat:1},'');apriPg({})};$('#x7').onclick=()=>history.state?.chat?history.back():chiudiPg();
$('#gruppoFoto').onclick=()=>$('#gruppoFile').click();
$('#gruppoFile').onchange=async e=>{const f=e.target.files[0],p=pg;e.target.value='';if(!f||!p)return;$('#gruppoEsito').textContent='';try{const u=await riduci(f);if(p!==pg)return;const G=gruppi[p.id];if(G){if(!capo(G))return;mettiFoto(G,u);spargi(G);spargiFoto(G,altriSoci(G));annota(G,'Hai cambiato la foto');cambiato()}else p.f=u;vistaPg()}catch(x){nota('foto: '+errore(x));$('#gruppoEsito').textContent='Non riesco a leggere questa foto: provane un’altra.'}};
$('#gruppoRinomina').onclick=()=>{const G=gruppi[pg?.id],n=$('#gruppoNome').value.trim().slice(0,40);if(!G||!capo(G))return;if(!n||n===G.n){$('#gruppoEsito').textContent=n?'Si chiama già così.':'Scrivi un nome.';return}G.n=n;annota(G,`Hai chiamato il gruppo «${n}»`);spargi(G);cambiato();$('#gruppoEsito').textContent='Nome cambiato.'};
$('#gruppoFatto').onclick=()=>{const n=$('#gruppoNome').value.trim().slice(0,40),G=gruppi[pg?.id],chi=[...pg.scelti];if(!G&&!n){$('#gruppoEsito').textContent='Manca il nome del gruppo.';$('#gruppoNome').focus();return}if(!chi.length){$('#gruppoEsito').textContent='Scegli almeno un amico.';return}
  if(G){pg.scelti.clear();invitaIn(G,chi);$('#gruppoEsito').textContent='Invito mandato.';return vistaPg()}const N=creaGruppo(n,pg.f,chi);chiudiPg();apriG(N)};
$('#gruppoEsci').onclick=()=>{const G=gruppi[pg?.id];if(!G)return;if(!pg.sicuro){pg.sicuro=1;$('#gruppoEsci').textContent=G.mio==='fuori'?'Sicuro? Si cancellano i messaggi':'Sicuro? Esci e cancelli i messaggi';return}chiudiPg();aperto=null;esciDaG(G);history.go(-2)};
/* ---------- messaggi vocali ----------
   L'audio si taglia in pezzi cifrati con una chiave usata solo per quel vocale e lasciati sul relay sotto un'etichetta a caso: il relay non sa di chi sono.
   Quando i pezzi ci sono tutti parte il biglietto (29), dentro la busta normale, con etichetta, chiave e impronte. Chi riceve scarica solo allora, una volta sola,
   controlla ogni pezzo, lo salva e manda la ricevuta di sempre (15). L'audio sta nell'archivio del telefono, non nella copia con la password. */
const PEZZO=+Q0.get('pezzo')||27600,PEZZI=14,MAXV=(+Q0.get('maxv')||120),COPIEV=3,TIPIV=['audio/webm;codecs=opus','audio/ogg;codecs=opus'],b64=b=>{let x='';for(let i=0;i<b.length;i+=8192)x+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(x)},caso=n=>hex(crypto.getRandomValues(new Uint8Array(n))),improntaV=d=>hex(sha256(T(d))).slice(0,32);
const audioDi=id=>db('readonly',o=>o.get('voce_'+id)),testiV=new Map(),riservaV=new Map();
const interoV=y=>Object.keys(y.vp).length===y.voce.n&&Object.values(y.vp).every(fatto);
async function scriviVoce(g,byte,m,s){const d=b64(byte),p=[];for(let i=0;i<d.length;i+=PEZZO)p.push(d.slice(i,i+PEZZO));if(p.length>PEZZI)throw Error('vocale troppo lungo');const id=caso(16);await db('readwrite',o=>o.put(byte,'voce_'+id));
  const y={id,con:g.k,t:'',o:Date.now(),su:{},voce:{s,m,n:p.length,T:caso(16),q:caso(32),h:p.map(improntaV)},vp:Object.fromEntries(p.map((_,i)=>[i,{}]))};testiV.set(id,p);msg.push(y);if(!salva()){msg.pop();stato();return false}nota(`vocale di ${s} s per ${g.n}: ${p.length} pezzi`);spedisciTutto();return true}
const biglietto=y=>eventoG({kind:29,t:Math.floor(y.o/1000),x:JSON.stringify({id:y.id,a:y.con,o:y.o,...y.voce})});
async function pezzoV(y,i){let p=testiV.get(y.id);if(!p){let b;try{b=await audioDi(y.id)}catch{return null}if(!b){if(!y.perso){y.perso=1;salva();disegna()}return null}const d=b64(b);p=y.voce.h.map((_,j)=>d.slice(j*PEZZO,j*PEZZO+PEZZO));if(improntaV(p[i])!==y.voce.h[i]){y.perso=1;salva();disegna();return null}testiV.set(y.id,p)}
  return imbusta('v'+y.id+i,()=>busta(y.voce.T,JSON.stringify({i,d:p[i]}),daHex(y.voce.q),generateSecretKey()))}
// Bastano tre copie di ogni pezzo, sui relay che hanno tutti. Ognuno comincia da un punto diverso, cosi' lavorano insieme.
function lavoriV(n,l){const io_n=RELAY.findIndex(r=>r[0]===n),di=x=>x&&(BASE.some(b=>b[0]===x[0])||diComune(x)),mioR=di(RELAY[io_n])||!canali.some((c,i)=>c.pronto&&di(RELAY[i]));if(!mioR)return;
  for(const y of msg)if(y.vp&&!y.letto&&!y.perso)for(let j=0;j<y.voce.n;j++){const i=(j+io_n*Math.ceil(y.voce.n/3))%y.voce.n,k=y.id+i;
    const serve=()=>{if(y.letto||y.perso)return false;const v=y.vp[i],ora_=Date.now(),r=riservaV.get(k)||{};if(ora_-(v[n]||0)<RINNOVO)return false;return new Set([...Object.keys(v).filter(x=>ora_-v[x]<RINNOVO),...Object.keys(r).filter(x=>x!==n&&ora_-r[x]<70000)]).size<COPIEV};
    if(serve())l.push({id:'v'+k,che:'vocale',serve,ev:()=>{riservaV.set(k,{...(riservaV.get(k)||{}),[n]:Date.now()});return pezzoV(y,i)},fatto(ev){y.vp[i][n]=ev.created_at*1000;const r=riservaV.get(k);if(r)delete r[n];salva();if(interoV(y)&&!fatto(y.su))canali.forEach(c=>c.svuota());disegna()}})}}
const diceV=y=>y.perso&&!y.letto&&!interoV(y)?'Non è partito: l’audio non è su questo telefono':y.letto||fatto(y.su)?dice(y)+(!y.letto&&vivi[y.con]?.w<'059'?'. '+gente[y.con].n+' deve premere «Aggiorna» per sentirlo':''):`Spedisco il vocale: ${Object.values(y.vp).filter(fatto).length} di ${y.voce.n}, non chiudere`;
/* arrivo */
let vociA=mem('vociA')||{},codaV=Promise.resolve();
function bigliettoV(x,g,ev,via){let o;try{o=JSON.parse(x.content)}catch{return visto(ev.id)}
  if(o.a!==io.k||!/^[0-9a-f]{32}$/.test(o.id)||!/^[0-9a-f]{32}$/.test(o.T)||!H(o.q)||!TIPIV.includes(o.m)||!(o.s>0&&o.s<=600)||!Array.isArray(o.h)||o.h.length!==o.n||!(o.n>0&&o.n<=PEZZI)||!o.h.every(z=>/^[0-9a-f]{32}$/.test(z))||!(o.o>0&&o.o<9e12))return visto(ev.id);
  const gia=msg.find(q=>q.id===o.id);if(gia){if(gia.da&&gia.con===g.k){gia.ric={};buste.delete('r'+gia.id);if(!salva())return}visto(ev.id);spedisciTutto();return}
  if(!vociA[o.id]){if(Object.keys(vociA).length>=60)return;vociA[o.id]={id:o.id,con:g.k,s:Math.round(o.s*10)/10,m:o.m,n:o.n,T:o.T,q:o.q,h:o.h,o:o.o,t:Date.now(),via,ho:{}};if(!mem('vociA',vociA)){delete vociA[o.id];return}nota('vocale in arrivo da '+g.n)}
  visto(ev.id);canali.forEach(c=>c.segui());disegna()}
const etichettaV=tag=>Object.values(vociA).find(v=>v.T===tag);
function pezzoArriva(ev,v){codaV=codaV.then(async()=>{if(fermo||vociA[v.id]!==v)return;let o;try{o=JSON.parse(nip44.decrypt(ev.content,daHex(v.q)))}catch{return}if(!Number.isInteger(o.i)||o.i<0||o.i>=v.n||v.ho[o.i]||typeof o.d!=='string'||improntaV(o.d)!==v.h[o.i])return;
    await db('readwrite',z=>z.put(o.d,`vp_${v.id}_${o.i}`));v.ho[o.i]=1;mem('vociA',vociA);disegna();if(Object.keys(v.ho).length<v.n)return;
    const p=[];for(let i=0;i<v.n;i++){const d=await db('readonly',z=>z.get(`vp_${v.id}_${i}`));if(!d){delete v.ho[i];mem('vociA',vociA);v.T&&canali.forEach(c=>{if(c.segue){c.segue.a='';c.segui()}});return}p.push(d)}
    const b=Uint8Array.from(atob(p.join('')),c=>c.charCodeAt(0));await db('readwrite',z=>z.put(b,'voce_'+v.id));if(fermo||msg.some(q=>q.id===v.id))return;
    const q={id:v.id,con:v.con,t:'',voce:{s:v.s,m:v.m},o:v.o,r:Date.now(),da:1,via:v.via,ric:{}};msg.push(q);if(!salva()){msg=msg.filter(z=>z!==q);stato();return}
    delete vociA[v.id];mem('vociA',vociA);torna(v.con);suono('arrivo');nota(`VOCALE RICEVUTO da ${gente[v.con]?.n}: ${v.s} s in ${sec(Date.now()-v.t)}`);canali.forEach(c=>c.segui());disegna();spedisciTutto();for(let i=0;i<v.n;i++)await db('readwrite',z=>z.delete(`vp_${v.id}_${i}`))
  }).catch(e=>nota('vocale: '+errore(e)))}
// Via l'audio dei messaggi che non ci sono piu', e i vocali mai arrivati per intero dopo un mese.
async function pulisciV(){try{for(const k in vociA)if(Date.now()-vociA[k].t>30*GIORNO*1000)delete vociA[k];mem('vociA',vociA);const c=new Set(msg.filter(q=>q.voce).map(q=>'voce_'+q.id));for(const k of await db('readonly',o=>o.getAllKeys()))if(typeof k==='string'&&(k.startsWith('voce_')&&!c.has(k)&&!msg.some(q=>'voce_'+q.id===k)&&!vociA[k.slice(5)]||k.startsWith('vp_')&&!vociA[k.split('_')[1]]))await db('readwrite',o=>o.delete(k))}catch(e){nota('pulizia vocali: '+errore(e))}}
/* ascolto */
let suonaV=null,ultimoV=null;const posV=new Map(),nodiV=new Map(),tempoV=s=>mmss(Math.max(0,Math.floor(s))),doveV=y=>suonaV?.y===y?Math.min(y.voce.s,suonaV.da+suonaV.ctx.currentTime-suonaV.t0):posV.get(y.id)||0;
function fermaV(fine){const a=suonaV;if(!a)return;posV.set(a.y.id,fine?0:doveV(a.y));suonaV=null;a.src.onended=null;try{a.src.stop()}catch{}aggiornaV(a.y)}
const apriAudio=async(b)=>new OfflineAudioContext(1,1,48000).decodeAudioData(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
async function ascoltaV(y){if(suonaV?.y===y)return fermaV();fermaV();const x=nodiV.get(y.id);try{ac??=new AudioContext();if(ac.state!=='running')await ac.resume();if(ultimoV?.id!==y.id){const b=await audioDi(y.id);if(!b){x.t.textContent='L’audio è rimasto sull’altro telefono';x.manca=1;return}ultimoV={id:y.id,buf:await apriAudio(b)}}
    if(suonaV||inChiamata())return;let da=posV.get(y.id)||0;if(da>=ultimoV.buf.duration-.1)da=0;const src=ac.createBufferSource();src.buffer=ultimoV.buf;src.connect(ac.destination);suonaV={y,src,da,t0:ac.currentTime,ctx:ac};src.onended=()=>fermaV(true);src.start(0,da);if(y.da&&!y.asc){y.asc=1;salva()}aggiornaV(y)}catch(e){nota('ascolto: '+errore(e));x.t.textContent='Non riesco a leggere questo vocale';x.manca=1}}
function aggiornaV(y){const x=nodiV.get(y.id);if(!x||x.manca)return;const su=suonaV?.y===y,p=doveV(y);x.b.textContent=su?'❚❚':'►';x.b.setAttribute('aria-label',su?'Ferma':'Ascolta');if(!x.tira)x.r.value=p;x.t.textContent=(su||p?tempoV(p)+' / ':'')+tempoV(y.voce.s+.5)+(y.da&&!y.asc?' · da ascoltare':'')}
function nodoV(y){let x=nodiV.get(y.id);if(!x){const e=nodo('div','','voce'),b=nodo('button',''),r=document.createElement('input'),t=nodo('span','');b.type='button';r.type='range';r.min=0;r.max=y.voce.s;r.step=.1;r.setAttribute('aria-label','Punto del vocale');x={e,b,r,t};nodiV.set(y.id,x);e.append(b,r,t);b.onclick=()=>ascoltaV(msg.find(q=>q.id===y.id)||y);
    r.oninput=()=>{x.tira=1};r.onchange=()=>{x.tira=0;const z=msg.find(q=>q.id===y.id)||y,su=suonaV?.y===z,dove=+r.value;fermaV();posV.set(z.id,dove);su?ascoltaV(z):aggiornaV(z)}}aggiornaV(y);return x.e}
/* registrazione: si tocca, si parla, si invia */
let vr=null;const puoV=()=>!!globalThis.MediaRecorder&&!!navigator.mediaDevices&&TIPIV.some(t=>MediaRecorder.isTypeSupported(t));
function vistaV(){const g=gente[aperto],t=$('#testo').value.trim(),v=!!g?.pr&&!t&&puoV();$('#vocale').hidden=!v;$('#modulo button').hidden=v;$('#registra').hidden=!vr;$('#modulo').hidden=!!vr;if(!vr)return;const f=vr.fase;$('#regTesto').textContent=vr.errore||(f==='apro'?'Apro il microfono…':f==='invio'?'Preparo il vocale…':(f==='parla'?'● ':'')+tempoV(vr.s||0)+(f==='ferma'?vr.pieno?' · due minuti sono il massimo':' · fermo, premi Invia':''));$('#regInvia').hidden=!!vr.errore;$('#regInvia').disabled=f==='apro'||f==='invio';$('#regNo').textContent=vr.errore?'Chiudi':'Cancella'}
const stopMic=v=>{clearInterval(v.giro);v.mic?.getTracks().forEach(t=>t.stop());v.ctx?.close().catch(()=>{});v.ctx=null};
async function registra(){const g=gente[aperto];if(!g?.pr||vr||inChiamata()||prova&&!prova.fine)return;fermaV();const v=vr={k:g.k,fase:'apro',pezzi:[],peso:0};vistaV();
  try{v.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});if(vr!==v)return stopMic(v);v.m=TIPIV.find(t=>MediaRecorder.isTypeSupported(t));v.r=new MediaRecorder(v.mic,{mimeType:v.m,audioBitsPerSecond:14000});v.r.ondataavailable=e=>{if(e.data.size){v.pezzi.push(e.data);v.peso+=e.data.size}};v.finito=new Promise(ok=>v.r.onstop=ok);v.mic.getAudioTracks()[0].onended=()=>fermaReg(v);
    v.r.start(500);v.t0=performance.now();v.fase='parla';v.ctx=new AudioContext();const an=v.ctx.createAnalyser();an.fftSize=512;v.ctx.createMediaStreamSource(v.mic).connect(an);const d=new Float32Array(512);
    v.giro=setInterval(()=>{if(v.fase!=='parla')return;v.s=(performance.now()-v.t0)/1000;an.getFloatTimeDomainData(d);let e=0;for(const x of d)e+=x*x;$('#regLivello').style.width=Math.min(100,Math.sqrt(e/512)*400)+'%';if(v.s>=MAXV||v.peso>PEZZO*.75*(PEZZI-1)){v.pieno=1;fermaReg(v)}else if(document.hidden||inChiamata())fermaReg(v);vistaV()},100);vistaV()}
  catch(e){nota('microfono: '+errore(e));stopMic(v);if(vr===v){v.errore=ERR[e.name]||'Non riesco a registrare.';vistaV()}}}
function fermaReg(v){if(v.fase!=='parla')return;v.s=(performance.now()-v.t0)/1000;v.fase='ferma';if(v.r.state!=='inactive')v.r.stop();stopMic(v);$('#regLivello').style.width=0;vistaV()}
function buttaReg(){const v=vr;vr=null;if(v){if(v.r?.state==='recording')v.r.stop();stopMic(v)}vistaV()}
async function inviaReg(){const v=vr;if(!v||v.fase==='apro'||v.fase==='invio')return;fermaReg(v);if(v.s<.7){v.errore='Troppo corto: tocca «Vocale», parla, poi «Invia».';return vistaV()}v.fase='invio';vistaV();
  try{await v.finito;const b=new Uint8Array(await new Blob(v.pezzi).arrayBuffer()),a=await apriAudio(b),s=Math.round(a.duration*10)/10,g=gente[v.k];if(vr!==v)return;if(!g||!await scriviVoce(g,b,v.m,s))throw Error('memoria piena');suono('invio');if(vr===v)vr=null;vistaV();disegna();$('#msg').scrollTop=1e9}
  catch(e){nota('vocale: '+errore(e));v.fase='ferma';v.errore='Non sono riuscito a preparare il vocale.';vistaV()}}
$('#vocale').onclick=registra;$('#regNo').onclick=buttaReg;$('#regInvia').onclick=inviaReg;$('#testo').addEventListener('input',vistaV);setInterval(()=>{if(!suonaV)return;if(inChiamata()||fermo)fermaV();else aggiornaV(suonaV.y)},200);
/* ---------- icona, inviti, aggiornamenti: tutto senza istruzioni ---------- */
// Se la pagina ha cambiato indirizzo, l'app va riproposta: quella installata prima era un'altra.
const percorso=location.pathname.replace(/index\.html$/,'');
if(mem('percorso')!==percorso){if(mem('percorso')||/open-itv/i.test(percorso)){mem('niente',null);mem('installata',null);R=R.filter(x=>x[1]!=='icona installata')}mem('percorso',percorso)}
// L'icona si ripropone una volta a tutti.
if(mem('identita')!==2){mem('niente',null);mem('installata',null);R=R.filter(x=>x[1]!=='icona installata');mem('reg',R);mem('identita',2)}
const comeApp=()=>matchMedia('(display-mode: standalone)').matches;if(mem('niente'))mem('iconaVista',2);else if(comeApp()&&!mem('iconaVista'))mem('iconaVista',1);let invito=null;
// Quando Chrome non riesce a creare l'app vera lascia un semplice collegamento, e poi non lo riconosce: torna a dire «non c'e'» e se ne potrebbero aggiungere all'infinito.
// Percio' si tiene un segno proprio (la data), che toglie solo la persona dicendo di averle cancellate. Con il segno presente non se ne mette mai un'altra.
const iconaMessa=()=>mem('iconaMessa')||0,segnaIcona=()=>{if(!(iconaMessa()>1))mem('iconaMessa',Date.now())};let vera=false;
if(!iconaMessa()&&(comeApp()||mem('installata')||mem('iconaVista')===1))mem('iconaMessa',1);
navigator.getInstalledRelatedApps?.().then(l=>{if(l.length){vera=true;if(!iconaMessa())mem('iconaMessa',1);striscia()}}).catch(()=>{});
const chiediIcona=async()=>{const i=invito;if(!i)return;invito=null;try{await i.prompt();const{outcome}=await i.userChoice;if(outcome==='accepted'){segnaIcona();messa=true}nota('icona: '+(outcome==='accepted'?'accettata':'rifiutata'))}catch(e){nota('icona: '+errore(e))}striscia()};
// Installata ma ancora nella scheda del browser: un tocco passa alla finestra dell'app.
const installata=()=>!!mem('installata')||R.some(x=>x[1]==='icona installata');
const volpe=/Android/.test(navigator.userAgent)&&/Firefox\//.test(navigator.userAgent);
/* ---------- numero e password ----------
   Una copia cifrata di identita', amici e messaggi sta sui relay e sui telefoni degli amici. Si trova e si apre solo con numero e password:
   da quei due, con un calcolo lento e pesante (scrypt), nascono sia la chiave che cifra sia quella che firma. Nessuno la puo' leggere, e nessuno puo' recuperare la password.
   Gli eventi sono firmati: un amico puo' rimetterli su un relay che li ha persi, ma non cambiarli. Due scompartimenti a turno: una scrittura interrotta non rovina la copia di prima. */
const COPIA=30078,netta=x=>x.normalize('NFKC').trim(),scorta={},memoChiavi={};let custodie=mem('custodie')||{};
const cassaDi=async(num,pw)=>hex(await scryptAsync(T(netta(pw)),T('io ti vedo '+num.replace(/\D/g,'')),{N:2**17,r:8,p:1,dkLen:32,maxmem:2**29}));
const chiavi=c=>memoChiavi[c]??=(()=>{const sk=sha256(T('itv copia firma '+c));return{sk,pk:getPublicKey(sk),q:sha256(T('itv copia chiave '+c))}})();
const custoditi=()=>[...(io?.cassa?[chiavi(io.cassa).pk]:[]),...Object.entries(custodie).filter(([k])=>gente[k]&&!tolti().includes(k)).map(x=>x[1])];
const conserva=pk=>db('readwrite',o=>o.put(JSON.stringify(scorta[pk]),'copia_'+pk)).catch(e=>nota('copia: '+errore(e)));
const comprimi=async t=>{const b=new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let x='';for(let i=0;i<b.length;i+=8192)x+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(x)},espandi=async t=>new Response(new Blob([Uint8Array.from(atob(t),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const sede=()=>{let x=mem('sede');if(!x){x=hex(crypto.getRandomValues(new Uint8Array(8)));mem('sede',x)}return x};
// Chi si ferma lascia al nuovo posto cio' che l'ultima copia non aveva ancora: messaggi e amici aggiunti dopo.
async function saluta(){const c=chiavi(io.cassa),da=(mem('copiaV')||0)-60000,z={s:sede(),v:Date.now(),gente:perCopia().gente,gruppi:Object.fromEntries(Object.entries(gruppi).map(([k,{f,...G}])=>[k,G])),msg:msg.filter(q=>(q.r||q.o)>da||q.letto>da).slice(-60)};while(JSON.stringify(z).length>45000&&z.msg.length)z.msg.shift();if(JSON.stringify(z).length>45000){z.gente={};z.gruppi={}}
  const ev=finalizeEvent({kind:COPIA,created_at:Math.floor(Date.now()/1000)+1,tags:[['d','z'],['expiration',String(Math.floor(Date.now()/1000)+30*GIORNO)]],content:nip44.encrypt(JSON.stringify(z),c.q)},c.sk);await Promise.race([dorme(10000),Promise.allSettled(canali.map(x=>x.manda(ev)))])}
function saluto(ev){if(!io.cassa||ev.pubkey!==chiavi(io.cassa).pk||!verifyEvent(ev))return;let z;try{z=JSON.parse(nip44.decrypt(ev.content,chiavi(io.cassa).q))}catch{return}if(z.s===sede())return;let n=0;for(const q of z.msg||[]){const mio=msg.find(m=>m.id===q.id);if(!mio){msg.push(q);n++}else if(q.letto&&!mio.letto)mio.letto=q.letto}
  for(const k in z.gente||{})if(!gente[k])gente[k]=z.gente[k];for(const k in z.gruppi||{})if(!gruppi[k]||z.gruppi[k].v>gruppi[k].v)gruppi[k]={...z.gruppi[k],...(gruppi[k]?.f&&gruppi[k].fh===z.gruppi[k].fh?{f:gruppi[k].f}:{})};msg.sort((a,b)=>(a.r||a.o)-(b.r||b.o));if(n)nota(`dal posto di prima: ${n} messaggi`);cambiato()}
function copiaArriva(ev,c){const d=ev.tags?.find(t=>t[0]==='d')?.[1],pk=ev.pubkey;if(d==='z'&&ev.content.length<90000)return saluto(ev);if(!/^[ab]\d{1,2}$/.test(d)||ev.content.length>90000||!custoditi().includes(pk)||!verifyEvent(ev))return;if(c.conta)c.conta[pk+d]=ev.created_at;
  const mia=io.cassa&&pk===chiavi(io.cassa).pk,s=scorta[pk]??={};if(!s[d]||s[d].created_at<ev.created_at){s[d]=ev;clearTimeout(copiaArriva[pk]);copiaArriva[pk]=setTimeout(()=>conserva(pk),500)}
  if(mia){try{const z=JSON.parse(nip44.decrypt(ev.content,chiavi(io.cassa).q));if(z.s!==sede()){const suo=z.e||0,mio=mem('ingresso')||0;
    // Vale l'ultimo ingresso voluto, non l'ultima copia: il posto lasciato puo' salvare in ritardo, o svegliarsi il giorno dopo, e non deve riprendersi il numero.
    if(suo>mio)altrove();else if(suo<mio){if(z.v>(mem('copiaV')||0)){mem('copiaV',z.v);clearTimeout(rifai);rifai=setTimeout(()=>fotografa(true),700)}}
    else if(z.v>(mem('sedeV')||0)&&z.v>(mem('copiaV')||0)){if(mem('sedeV')&&!mem('copiaI'))mem('copiaV',z.v);else altrove()}}}catch{}}}
// Lo stesso numero in un solo posto alla volta, come ICQ: chi entra per ultimo resta.
let uscendo=false;async function altrove(){if(uscendo)return;uscendo=true;nota('entrato da un altro telefono o browser: qui mi fermo');mem('altrove',1);mostraAltrove();try{await saluta()}catch(e){nota('saluto: '+errore(e))}ferma()}
function mostraAltrove(){for(const x of['#dentro','#ingresso','#rimettiBox','#diario','#lab','#nuovo','#gruppo','#cassa'])$(x).hidden=true;$('#altrove').hidden=false}
$('#tornaQui').onclick=()=>{localStorage.oicq15_altrove='2';location.reload()};
const perCopia=()=>{const d=Object.fromEntries(PORTA.map(k=>[k,mem(k)]));d.gente=Object.fromEntries(Object.entries(d.gente||{}).map(([k,g])=>{const{chi,risp,cus,rel,...x}=g;return[k,x]}));delete d.bozze;d.msg=(d.msg||[]).slice(-300);while(JSON.stringify(d.msg).length>200000)d.msg=d.msg.slice(20);return d};
const impronta=x=>hex(sha256(T(JSON.stringify(x)))).slice(0,16);
let copiando=false,rifai;async function fotografa(subito){if(!io?.cassa||fermo||uscendo||copiando)return;const d=perCopia(),{msg:_,relayBuoni:_r,posta:_p,...base}=d,ib=impronta(base),it=impronta({...base,msg:_}),u=mem('copiaI')||{};if(it===u.it&&!subito)return;if(ib===u.ib&&!subito&&Date.now()-(mem('copiaV')||0)<300000&&!document.hidden)return;copiando=true;
  try{const c=chiavi(io.cassa),t=await comprimi(JSON.stringify(d)),n=Math.ceil(t.length/30000),a=u.slot==='a'?'b':'a',v=Math.max(Date.now(),(mem('copiaV')||0)+1),dopo=Math.floor((mem('copiaV')||0)/1000)+1,s=scorta[c.pk]??={};if(n>60)throw Error('troppo grande');
    for(let i=0;i<n;i++){const x=a+i;s[x]=finalizeEvent({kind:COPIA,created_at:Math.max(Math.floor(v/1000),dopo,(s[x]?.created_at||0)+1),tags:[['d',x],['expiration',String(Math.floor(v/1000)+365*GIORNO)]],content:nip44.encrypt(JSON.stringify({v,i,n,e:mem('ingresso')||0,s:sede(),d:t.slice(i*30000,i*30000+30000)}),c.q)},c.sk)}
    for(const x of Object.keys(s))if(x[0]===a&&+x.slice(1)>=n)delete s[x];if(fermo)return;mem('copiaV',v);mem('copiaI',{ib,it,slot:a,n});await conserva(c.pk);nota(`copia nella rete: ${n} ${n===1?'busta':'buste'}`);spedisciTutto()}catch(e){nota('copia: '+errore(e))}finally{copiando=false;mostraCassa()}}
setInterval(()=>fotografa(),(+Q0.get("copiaogni")||20)*1000);document.addEventListener("visibilitychange",()=>{if(document.hidden)fotografa()});
async function caricaScorte(){for(const pk of custoditi())try{const t=await db('readonly',o=>o.get('copia_'+pk));if(t)scorta[pk]={...JSON.parse(t),...scorta[pk]}}catch{}}
// Dagli eventi trovati, la copia completa piu' recente.
async function componi(evs,cassa){const c=chiavi(cassa),g={};for(const ev of evs){if(ev.pubkey!==c.pk||!verifyEvent(ev))continue;try{const z=JSON.parse(nip44.decrypt(ev.content,c.q));(g[z.v]??={n:z.n,e:z.e||0,p:{}}).p[z.i]=z.d}catch{}}
  for(const v of Object.keys(g).map(Number).sort((a,b)=>g[b].e-g[a].e||b-a)){const x=g[v];if(Object.keys(x.p).length!==x.n)continue;try{return{v,e:x.e,d:JSON.parse(await espandi(Array.from({length:x.n},(_,i)=>x.p[i]).join('')))}}catch(e){nota('copia illeggibile: '+errore(e))}}return null}
async function leggiRelay(filtro,ev_,dove=RELAY){let ok=0;await Promise.allSettled(dove.map(async([nome,u])=>{try{const w=await(await tor()).connectWebSocket(u,{timeoutMs:60000});await w.send(JSON.stringify(['REQ','a',filtro]));for(;;){const x=await entro(w.receive(),40000,'lettura');if(!x)break;if(x.type!=='text')continue;const j=JSON.parse(x.text);if(j[0]==='EVENT')ev_(j[2]);else if(j[0]==='EOSE'){ok++;break}else if(j[0]==='CLOSED')break}w.close().catch(()=>{})}catch(e){nota('lettura da '+nome+': '+errore(e))}}));return ok}
const attesa_=(testo,dico)=>{const t0=Date.now(),f=()=>dico(`${testo}\nResta su questa pagina: può volerci un minuto. ${Math.round((Date.now()-t0)/1000)} s`);f();const o=setInterval(f,1000);return()=>clearInterval(o)};
// Prende il posto di quello che c'e' qui. Se qui c'era un'altra persona, si chiede e si conserva.
function adotta(d,da,extra,dico){if(!H(d?.io?.s)||!H(d.io.k))throw Error('dati non validi');const prendi=()=>{d.gruppi??={};d.posta??={};if(io&&io.k!==d.io.k)mem('conf',{});if(io&&io.k!==d.io.k)localStorage.oicq15_prima=JSON.stringify(Object.fromEntries(PORTA.map(k=>[k,mem(k)])));if(io&&io.k===d.io.k){d.gente={...gente,...d.gente};d.gruppi={...gruppi,...d.gruppi};d.posta={...posta,...d.posta};d.msg=[...msg.filter(q=>!d.msg.some(z=>z.id===q.id)),...d.msg]}
    for(const k of PORTA)if(d[k]!=null&&!mem(k,d[k]))throw Error('memoria piena');for(const[r_]of RELAY){mem('numero_'+r_,null);mem('copiaSu_'+r_,null);mem('copieT_'+r_,null)}mem('unito',1);mem('schema',2);mem('niente',null);mem('sede',null);for(const k in extra)mem(k,extra[k]);delete localStorage.oicq15_altrove;delete localStorage.oicq15_passato;nota('arrivato '+da+': '+d.io.n);location.replace(location.pathname)};
  if(io&&io.k!==d.io.k){dico(`Qui c’è già «${io.n}», ${io.num||''}. Vuoi usare al suo posto «${d.io.n}», ${d.io.num||''}?`);$('#arrivoSi').hidden=false;$('#arrivoSi').textContent='Usa '+d.io.n;$('#arrivoNo').textContent='Tieni '+io.n;$('#arrivoSi').onclick=prendi}else prendi()}
async function rientra(cassa,num){const dico=t=>$('#arrivoTesto').textContent=t;$('#ingresso').hidden=$('#altrove').hidden=true;$('#arrivo').hidden=false;$('#arrivoSi').hidden=true;$('#arrivoNo').textContent='Annulla';$('#arrivoNo').onclick=()=>location.replace(location.pathname);accendi();let via=attesa_('Cerco i tuoi dati nella rete.',dico);
  try{cassa=typeof cassa==='function'?await cassa():cassa;const evs=[];let ok=0;for(let i=0;i<4&&!ok;i++){if(i)await dorme(3000);ok=await leggiRelay({kinds:[COPIA],authors:[chiavi(cassa).pk],limit:200},e=>evs.push(e))}let x=await componi(evs,cassa);
    if(!x){via();via=attesa_('Cerco anche su altri relay.',dico);const q=[...COMUNI,...CANDIDATI].map(z=>[nomeRelay(z),z]).filter(z=>!RELAY.some(y=>y[1]===z[1]));while(q.length&&!x){ok+=await leggiRelay({kinds:[COPIA],authors:[chiavi(cassa).pk],limit:200},e=>evs.push(e),q.splice(0,6));x=await componi(evs,cassa)}}
    via();if(!x&&!ok)throw Error('la rete non risponde');if(!x)throw Error(num?'con questo numero e questa password non trovo niente':'la copia non c’è più');x.d.io.cassa=cassa;adotta(x.d,'dalla rete',{sedeV:x.v,copiaV:x.v,copiaI:null,ingresso:Math.max(Date.now(),(x.e||0)+1)},dico)}
  catch(e){via();nota('rientro: '+errore(e));dico(`Non ci sono riuscito: ${errore(e)}.${num?'\nControlla numero e password. Se sono giusti, riprova quando un tuo amico ha Io Ti Vedo aperto: il suo telefono custodisce una copia.':''}`);$('#arrivoNo').textContent='Indietro'}}
const debole=(pw,num)=>{const x=netta(pw);if(x.length<10)return'Almeno 10 caratteri.';if(/^\d+$/.test(x)||new Set(x.toLowerCase()).size<6)return'Troppo facile da indovinare: usa più parole.';if(x.toLowerCase().includes(io.n.toLowerCase())&&x.length<io.n.length+8||x.replace(/\D/g,'')===num.replace(/\D/g,''))return'Non usare il tuo nome o il tuo numero.';return''};
const proponi=()=>{const c='bcdfglmnprstvz',v='aeiou',b=crypto.getRandomValues(new Uint32Array(16));let x='';for(let i=0;i<16;i++){x+=i%2?v[b[i]%5]:c[b[i]%14];if(i%4===3&&i<15)x+='-'}return x};
function mostraCassa(){if($('#cassa').hidden)return;const c=io?.cassa,k=c&&chiavi(c).pk,u=mem('copiaI'),s=c&&scorta[k]||{},eventi=Object.entries(s).filter(([d])=>u&&d[0]===u.slot),su=u?RELAY.filter(([n])=>{const h=mem('copiaSu_'+n)||{};return eventi.length>=u.n&&eventi.every(([d,e])=>(h[k+d]||0)>=e.created_at)}).length:0,am=Object.values(gente).filter(g=>g.cus?.pk===k).length;
  $('#pwStato').textContent=!c?'':su?`Copia al sicuro su ${su} relay${am?`, affidata anche a ${am} ${am===1?'amico':'amici'}`:''}. Ultima: ${ora(mem('copiaV'))}.`:'Sto mettendo la copia nella rete…'}
const cassaApri=()=>{$('#diario').hidden=true;$('#cassa').hidden=false;if(!history.state?.chat)history.pushState({chat:1},'');$('#pwNumero').value=io.num||'';$('#pw').value='';$('#pwEsito').textContent='';$('#pwTesto').textContent=io.cassa?'La password c’è già. Per cambiarla scrivine una nuova.':'Con il tuo numero e una password ritrovi nome, amici e messaggi da qualunque telefono o browser.';mostraCassa()};
$('#pwApri').onclick=$('#mettiPw').onclick=cassaApri;$('#nientePw').onclick=()=>{mem('nientePw',Date.now());striscia()};$('#pwProponi').onclick=()=>{$('#pw').value=proponi();$('#pw').type='text';$('#pwEsito').textContent='Scrivila su un foglio prima di toccare «Salva».'};const mostra=(b,c)=>{const f=()=>b.textContent=c.type==='text'?'Nascondi':'Mostra';b.onclick=()=>{c.type=c.type==='text'?'password':'text';f()};new MutationObserver(f).observe(c,{attributes:true,attributeFilter:['type']})};mostra($('#pwMostra'),$('#pw'));mostra($('#rMostra'),$('#rPw'));
$('#pwForm').onsubmit=async e=>{e.preventDefault();const pw=$('#pw').value,no=io.num?debole(pw,io.num):'Il numero non è ancora pronto: riprova fra poco.';if(no){$('#pwEsito').textContent=no;return}const b=$('#pwSalva');b.disabled=true;$('#pwEsito').textContent='Un momento…';await dorme(50);
  try{const vecchia=io.cassa,x=await cassaDi(io.num,pw);if(vecchia&&vecchia!==x){const c=chiavi(vecchia),s=scorta[c.pk]||{};for(const d of Object.keys(s)){const ev=finalizeEvent({kind:COPIA,created_at:Math.floor(Date.now()/1000)+1,tags:[['d',d]],content:nip44.encrypt('vuoto',c.q)},c.sk);for(const k of canali)k.manda(ev)}delete scorta[c.pk];db('readwrite',o=>o.delete('copia_'+c.pk)).catch(()=>{});for(const[n]of RELAY)mem('copiaSu_'+n,null)}
    io.cassa=x;mem('io',io);mem('copiaI',null);for(const g of Object.values(gente))delete g.cus;salva();canali.forEach(c=>c.segui());$('#pwEsito').textContent='Password salvata. Se la dimentichi nessuno può recuperarla: tienila scritta.';$('#pw').value='';$('#pw').type='password';nota(vecchia?'password cambiata':'password messa');striscia();await fotografa(true)}catch(e){$('#pwEsito').textContent=errore(e)}finally{b.disabled=false}};
$('#hoNumero').onclick=()=>{$('#entra').hidden=true;$('#rientra').hidden=false;$('#rNumero').focus()};$('#rNo').onclick=()=>{$('#rientra').hidden=true;$('#entra').hidden=false};
$('#rientra').onsubmit=e=>{e.preventDefault();const n=$('#rNumero').value.replace(/\D/g,''),pw=$('#rPw').value;if(n.length!==9){$('#rEsito').textContent='Il numero ha 9 cifre.';return}rientra(()=>dorme(100).then(()=>cassaDi(n,pw)),n)};

/* ---------- da Firefox a Chrome ----------
   I due browser non si vedono fra loro. I dati passano dal relay, cifrati con una chiave usata una volta sola e scaduti dopo mezz'ora; la chiave va a Chrome
   nella parte dell'indirizzo dopo il cancelletto, che non arriva a nessun sito. Dopo il passaggio Firefox si ferma: la stessa persona non sta in due posti. */
const PORTA=['io','gente','msg','tolti','no','chiede','cerco','bozze','umore','caratteri','relayBuoni','gruppi','posta'],tagPassa=K=>hex(sha256(T('itv trasloco '+K))).slice(0,32);
const versoChrome=K=>{location.href='intent://'+location.host+new URL('index.html',location.href).pathname+(K?'#passa='+K:'')+'#Intent;scheme=https;package=com.android.chrome;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end'};
let passando=false;async function passaAChrome(){if(passando)return;passando=true;const b=[$('#mettiIcona'),$('#rimettiOra')],dico=t=>{$('#iconaTesto').textContent=t;$('#rimettiTesto').textContent=t};b.forEach(x=>x.disabled=true);
  try{dico('Preparo il passaggio a Chrome…');const vie=canali.filter(c=>c.pronto);if(!vie.length)throw Error('aspetta «Sei collegato» e riprova');const K=hex(crypto.getRandomValues(new Uint8Array(32))),t=JSON.stringify(Object.fromEntries(PORTA.map(k=>[k,mem(k)]))),n=Math.ceil(t.length/9000);
    let motivo='',fatto_=false;for(const c of vie){let i=0;for(;i<n;i++){const[ok,m]=await c.manda(busta(tagPassa(K),JSON.stringify({i,n,d:t.slice(i*9000,i*9000+9000)}),daHex(K),generateSecretKey(),1800));if(!ok){motivo=c.n+' '+m;break}}if(i===n){fatto_=true;break}}
    if(!fatto_)throw Error(motivo);
    nota(`passaggio a Chrome: ${n} buste`);mem('passato',{K,t:Date.now()});ferma();mostraPassato();versoChrome(K)}catch(e){nota('passaggio a Chrome: '+errore(e));dico('Non ci sono riuscito: '+errore(e)+'.')}finally{passando=false;b.forEach(x=>x.disabled=false)}}
function ferma(){filo?.pause();smettiCitta(true);if(inChiamata())fineCall(chiamata,'Aperto in un altro posto: qui la chiamata si chiude.');fermo=true;tor_?.then(c=>c.close()).catch(()=>{});for(const c of canali){c.pronto=false;c.sveglia?.()}}
function mostraPassato(){for(const x of['#dentro','#ingresso','#rimettiBox','#diario','#lab','#nuovo','#gruppo'])$(x).hidden=true;const p=JSON.parse(localStorage.oicq15_passato||'null'),vivo=p&&Date.now()-p.t<1500000;$('#passato').hidden=false;$('#passatoTesto').textContent=vivo?'Se Chrome non si è aperto da solo, tocca il tasto. Lì aspetta «Sei collegato» e tocca «Installa»: l’icona è fatta.':'Io Ti Vedo ora sta in Chrome, con i tuoi amici e i tuoi messaggi.';$('#passaOra').onclick=()=>versoChrome(vivo?p.K:'')}
$('#resta').onclick=()=>{delete localStorage.oicq15_passato;location.reload()};$('#vaiChrome').hidden=!volpe;$('#vaiChrome').onclick=()=>versoChrome('');
// In Chrome: si leggono le buste e si riparte da quei dati.
async function arrivo(K){const dico=t=>$('#arrivoTesto').textContent=t;$('#ingresso').hidden=true;$('#arrivo').hidden=false;accendi();const t0=Date.now(),pezzi={};let n=0;$('#arrivoNo').onclick=()=>location.replace(location.pathname);const via=attesa_('Porto qui nome, numero, amici e messaggi.',dico),tutto=()=>n&&Object.keys(pezzi).length===n;
  try{while(!tutto()){await leggiRelay({kinds:[KIND],'#t':[tagPassa(K)],limit:200},ev=>{if(!verifyEvent(ev))return;try{const z=JSON.parse(nip44.decrypt(ev.content,daHex(K)));n=z.n;pezzi[z.i]=z.d}catch{}});if(tutto())break;if(Date.now()-t0>300000)throw Error('non trovo i dati');await dorme(3000)}
    via();adotta(JSON.parse(Array.from({length:n},(_,i)=>pezzi[i]).join('')),'da Firefox',{copiaI:null,sedeV:Date.now(),ingresso:Date.now()},dico)}
  catch(e){via();nota('arrivo da Firefox: '+errore(e));dico('Non ci sono riuscito: '+errore(e)+'. Torna in Firefox e tocca «Resto in Firefox»: lì c’è ancora tutto.');$('#arrivoNo').textContent='Continua in Chrome'}}
function apriApp(){nota('passo alla finestra di Io Ti Vedo');location.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end'}
// Chi ha gia' risposto all'avviso dell'icona, con Apri o con ✕, o ha gia' usato l'app, non lo rivede piu'. Questo segno non si cancella mai, nemmeno rientrando col numero. Solo se Chrome dice che l'app non c'e' piu' si offre di nuovo «Installa», ma non a chi aveva detto ✕ (2).
const nienteIcona=()=>mem('niente')||!!invito&&!!iconaMessa()||!messa&&(mem('iconaVista')===2||mem('iconaVista')&&!invito);
function striscia(){pannello();$('#avvisoPw').hidden=Object.values(gruppi).some(G=>G.mio==='inv')||!mem('collegato')||!io||!!io.cassa||Date.now()-(mem('nientePw')||0)<3*GIORNO*1000;if(!mem('collegato')){$('#icona').hidden=true;return} // prima il collegamento: uscire dalla pagina adesso lo farebbe ripartire da zero
  if((installata()||zitto)&&!comeApp()&&io&&!nienteIcona()){$('#icona').hidden=false;$('#mettiIcona').hidden=false;$('#mettiIcona').textContent='Apri';$('#iconaTesto').textContent=messa?'Icona creata: cercala in fondo alle altre app':'È già fra le tue app, di solito in fondo';return}$('#mettiIcona').textContent='Installa';const f=/Android/.test(navigator.userAgent)&&/Firefox\//.test(navigator.userAgent),no=comeApp()||nienteIcona()||!io;$('#icona').hidden=no||!(invito||f);$('#mettiIcona').hidden=!invito&&!f;if(f&&!invito)$('#mettiIcona').textContent='Metti l’icona';$('#iconaTesto').textContent=invito?'Tienila tra le tue app':'Vuoi l’icona di Io Ti Vedo?'}
// Rimettere l'icona: una pagina non puo' togliere un'app da Android. Si spiega come fare, e al ritorno si propone subito quella nuova.
// Provato in Chromium: non propone di installare solo quando l'app c'e' gia'. Allora si offre di aprirla, e aprendola l'icona prende l'indirizzo nuovo.
// L'identita' nel manifest deve restare «./», la stessa delle prime versioni: e' cosi' che l'icona nuova prende il posto della vecchia.
let zitto=false;setTimeout(()=>{if(!invito&&!comeApp()&&!mem('installata')&&/Android.*Chrome\//.test(navigator.userAgent)){zitto=true;nota('icona: Chrome non la propone, di solito perché l’app c’è già');striscia()}},5000);
// Due domande: vuoi creare l'icona? vuoi toglierla? La prima la esegue Chrome. La seconda no: nessuna pagina web puo' disinstallare un'app, quindi si spiega come fare.
let messa=false,modoIcona='crea',cancellate=false;function pannello(){if($('#rimettiBox').hidden)return;const f=/Firefox\//.test(navigator.userAgent),app=comeApp(),b=$('#rimettiOra'),t=$('#rimettiTesto'),d=iconaMessa();
  $('#rimettiTitolo').textContent=modoIcona==='togli'?'Cancella l’icona':'Metti l’icona';b.disabled=passando;if(passando)return;
  const come='1. Vai alla schermata con le tue app.\n2. Tieni premuta l’icona «Io Ti Vedo» e tocca «Disinstalla» o «Rimuovi». Se ne vedi più di una, cancellale tutte.\n3. Torna qui e tocca il tasto.\n\nSu molti Samsung, tenendone premuta una, compare «Seleziona»: così le togli tutte insieme.';
  if(modoIcona==='togli'){b.hidden=cancellate;b.textContent='Le ho cancellate';t.textContent=cancellate?'Bene. Quando la vuoi di nuovo, tocca «Metti l’icona».':'Vuoi cancellare l’icona? Android lo lascia fare solo a te:\n\n'+come;return}
  const vecchia=!messa&&!app&&!f&&(d||vera||zitto);
  t.textContent=messa?'Fatto. L’icona si chiama «Io Ti Vedo»: la trovi nella schermata principale o in fondo alle altre app.\n\nNon serve premere di nuovo.':app?'L’icona c’è già: sei entrato proprio da lì. Se ne vedi altre uguali, cancellale.':f?'Firefox non sa creare icone da solo, Chrome sì. Se vuoi, passo a Chrome portando con me nome, numero, amici e messaggi.':vecchia?`Un’icona ${d>1?'l’hai già messa il '+new Date(d).toLocaleDateString('it-IT',{day:'numeric',month:'long'}):'c’è già'}. Per averne una sola, prima si cancella la vecchia:\n\n`+come:invito?'Vuoi l’icona di Io Ti Vedo fra le tue app? Così lo apri con un tocco.':'Chrome si sta preparando. Aspetta qualche secondo…';
  b.hidden=messa||app||!f&&!vecchia&&!invito;b.textContent=f?'Sì, passa a Chrome':vecchia?'Fatto, metti la nuova':'Sì, metti l’icona'}
const apriIcona=m=>()=>{modoIcona=m;cancellate=false;$('#rimettiBox').hidden=false;if(!history.state?.chat)history.pushState({chat:1},'');pannello()};$('#creaIcona').onclick=apriIcona('crea');$('#togliIcona').onclick=apriIcona('togli');
const tolte=()=>{for(const k of['iconaMessa','installata'])mem(k,null);R=R.filter(x=>x[1]!=='icona installata');mem('reg',R);messa=vera=false;nota('icone cancellate, dice la persona')};
$('#rimettiOra').onclick=()=>{if(modoIcona==='togli'){tolte();cancellate=true;return striscia()}if(volpe&&!invito)return passaAChrome();if(iconaMessa()||vera||zitto){tolte();
    // Chrome si accorge che l'icona non c'e' piu' solo ricaricando la pagina.
    if(!invito){mem('rifaiIcona',Date.now());return location.reload()}}return chiediIcona()};
if(Date.now()-(mem('rifaiIcona')||0)<60000)setTimeout(()=>{if(io&&!fermo)$('#creaIcona').onclick()},800);mem('rifaiIcona',null);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invito=e;zitto=false;if(mem('installata')){mem('installata',null);R=R.filter(x=>x[1]!=='icona installata');mem('reg',R)}striscia()});addEventListener('appinstalled',()=>{nota('icona installata');segnaIcona();mem('installata',1);mem('iconaVista',mem('iconaVista')||1);messa=true;striscia()});
$('#mettiIcona').onclick=()=>{if(!invito&&(installata()||zitto)){mem('iconaVista',mem('iconaVista')||1);$('#icona').hidden=true}return volpe&&!invito?passaAChrome():installata()||zitto?apriApp():chiediIcona()};$('#nienteIcona').onclick=()=>{mem('niente',1);mem('iconaVista',2);if(installata())$('#icona').hidden=true;else striscia()};
// Il link e' sempre lo stesso e non contiene niente: il numero sta scritto nel messaggio. Col nome del file, perche' l'indirizzo corto su GitHub a volte da' 404.
const invitaCon=b=>async()=>{if(!io.num)return;const url=new URL('index.html',location.href).href,testo='Scrivimi su Io Ti Vedo. Il mio numero è '+io.num,era=b.textContent;try{if(navigator.share)await navigator.share({title:'Io Ti Vedo',text:testo,url});else{await navigator.clipboard.writeText(testo+'\n'+url);b.textContent='Copiato';setTimeout(()=>b.textContent=era,2500)}}catch{}};
$('#invita').onclick=invitaCon($('#invita'));$('#invita2').onclick=invitaCon($('#invita2'));
// Si aggiorna solo quando la persona preme il bottone. Un controllo automatico farebbe sapere a chi ospita la pagina a che ora si e' in linea e per quanto.
// La novita' si viene a sapere dagli amici, attraverso Tor: il loro battito dice che versione hanno. Vale solo come invito a premere: la pagina arriva sempre e soltanto dal suo sito.
let novita=false,aggiornando=false;const dicoA=t=>{$('#aggiornaTesto').textContent=t||(novita?'C’è una versione nuova: premi Aggiorna':'Premilo spesso per avere sempre l’ultima versione');$('#aggiornaBox').classList.toggle('nuova',novita)};
// Se il sito non da' ancora la versione dell'amico, premere non serve: l'avviso tace per dieci minuti, poi un'ora, poi sei. Senno' il battito dell'amico lo riaccende ogni minuto.
let vAmico='';function versioneAmico(v){if(!/^\d{3}$/.test(v)||v<=VERSIONE)return;if(v>vAmico)vAmico=v;const z=mem('taci');if(novita||aggiornando||z?.v>=v&&Date.now()<z.fino)return;novita=true;dicoA()}
function taci(v){const z=mem('taci'),n=z?.v===v?Math.min(z.n+1,2):0;mem('taci',{v,n,fino:Date.now()+[10,60,360][n]*60000});novita=false}
async function aggiorna(){if(aggiornando||fermo||!io)return;if(inChiamata()||prova&&!prova.fine)return dicoA('Prima finisci la chiamata');aggiornando=true;$('#aggiorna').disabled=true;dicoA('Controllo…');let t='';try{const x=await fetch('versione.txt?'+Date.now(),{cache:'no-store'});if(!x.ok)throw 0;const v=(await x.text()).trim();if(!/^[0-9a-z]{1,12}$/.test(v))throw 0;
    if(v<=VERSIONE){if(vAmico>VERSIONE){taci(vAmico);t=`Un amico ha già la ${vAmico}, ma questo sito dà ancora la ${v}. Riprova più tardi`}else{novita=false;t='Hai già l’ultima versione, la '+VERSIONE}}else{const y=await fetch(location.pathname+'?v='+v,{cache:'reload'});if(!y.ok||!(await y.text()).includes(JSON.stringify(v))){taci(v>vAmico?v:vAmico);t='La versione '+v+' sta arrivando: riprova fra qualche minuto'}else if(inChiamata())t='Prima finisci la chiamata';else{dicoA('Aggiorno alla '+v+'…');nota('aggiorno alla '+v);for(const u of new Set([location.pathname,new URL('index.html',location.href).pathname]))await fetch(u,{cache:'reload'}).catch(()=>{});for(let i=0;i<50&&canali.some(c=>c.inCorso);i++)await dorme(100);location.replace(location.pathname+'?v='+v);return}}}
  catch{t='Non riesco a controllare: riprova fra poco'}aggiornando=false;$('#aggiorna').disabled=false;dicoA(t);setTimeout(()=>{if(!aggiornando)dicoA()},6000)}
$('#aggiorna').onclick=aggiorna;dicoA();
/* ---------- ingresso ---------- */
// Io Ti Vedo non manda avvisi. Chi aveva provato le versioni con il trillo viene ripulito qui.
async function ripulisci(){try{for(const g of await navigator.serviceWorker?.getRegistrations()||[]){if(!g.scope.startsWith(new URL('.',location.href).href))continue;await(await g.pushManager?.getSubscription())?.unsubscribe();await g.unregister();nota('avvisi rimossi')}}catch(e){nota('pulizia avvisi: '+errore(e))}
  if(io?.push){delete io.push;mem('io',io)}}
let luce;const accendi=async()=>{try{luce=await navigator.wakeLock?.request('screen')}catch{}};
function parti(){$('#ingresso').hidden=true;$('#dentro').hidden=false;mostraMe();prepara();disegna();di('Avvio…');accendi();canali.forEach(c=>c.vivi());prima();striscia();navigator.storage?.persist?.().catch(()=>{})}
$('#entra').onsubmit=e=>{e.preventDefault();const n=$('#mioNome').value.trim();if(!n)return;$('#entra button').disabled=true;const s=generateSecretKey();io={n:n.slice(0,30),s:hex(s),k:getPublicKey(s),c:hex(crypto.getRandomValues(new Uint8Array(16)))};mem('io',io);nota('entrato come '+io.n);parti()};
document.addEventListener('visibilitychange',()=>{nota(document.hidden?'pagina nascosta':'pagina visibile');if(document.hidden){if(!tenuto())batti(true)}else{reggi();batti();canali.forEach(c=>c.polso());if(!canali.some(c=>c.pronto))canali.forEach(c=>c.sveglia?.());disegna();accendi()}});
if(history.state||location.search)history.replaceState(null,'',location.pathname);disegnaReg();
(async()=>{
  // Funziona la finestra che si sta guardando: tornando davanti riprende il posto da sola. Una scheda nascosta non lo prende mai.
  if(document.hidden)await new Promise(r=>document.addEventListener('visibilitychange',function f(){if(!document.hidden){document.removeEventListener('visibilitychange',f);r()}}));
  const riprendi=()=>{if(fermo&&!document.hidden&&$('#passato').hidden&&$('#altrove').hidden)location.reload()};document.addEventListener('visibilitychange',riprendi);addEventListener('focus',riprendi);addEventListener('pageshow',e=>{if(e.persisted)riprendi()});
  if(navigator.locks)await new Promise(ok=>{navigator.locks.request('oicq15',{steal:true},()=>{ok();return new Promise(()=>{})}).catch(()=>{fermo=true;$('#dentro').hidden=true;$('#ingresso').hidden=true;$('#doppia').hidden=false;tor_?.then(c=>c.close()).catch(()=>{});for(const c of canali){c.pronto=false;c.sveglia?.()}})});
  io=mem('io');gente=mem('gente')||{};msg=leggiMsg();cerco=mem('cerco')||{};chiede=mem('chiede')||{};gruppi=mem('gruppi')||{};posta=mem('posta')||{};conf=mem('conf')||{};vociA=mem('vociA')||{};Object.assign(bozze,mem('bozze')||{});
  await ripulisci();if(PASSA)return arrivo(PASSA);if(localStorage.oicq15_altrove==='2'&&io?.cassa){rientra(io.cassa);return}if(mem('altrove')&&io){ferma();mostraAltrove();return}await caricaScorte();if(mem('passato')){ferma();mostraPassato();return}if(io){parti();setTimeout(pulisciV,20000)}})();
