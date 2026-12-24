import {generateSecretKey,getPublicKey,finalizeEvent,verifyEvent} from 'nostr-tools/pure';
import * as nip44 from 'nostr-tools/nip44';
import {sha256} from '@noble/hashes/sha2.js';
const $=s=>document.querySelector(s),dorme=ms=>new Promise(r=>setTimeout(r,ms)),T=x=>new TextEncoder().encode(x);
const RELAY=[['oxtr','ws://oxtrdevav64z64yb7x6rjg4ntzqjhedm5b5zjqulugknhzr46ny2qbad.onion'],['gnostr2','ws://gnostr2jnapk72mnagq3cuykfon73temzp77hcbncn4silgt77boruid.onion']];
const Q0=new URLSearchParams(location.search),VERSIONE='032',KIND=4243,VIVO=24243,GIORNO=86400;
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),daHex=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),H=x=>/^[0-9a-f]{64}$/.test(x);
let pieno=false; // il telefono non accetta piu' dati: si dice, e non si conferma niente che non sia stato salvato
let fermo=false; // un'altra finestra ha preso il posto di questa: non scrivere piu' niente
const mem=(k,v)=>{if(v===undefined){try{return JSON.parse(localStorage['oicq15_'+k]??'null')}catch{return null}}if(fermo)return false;try{localStorage['oicq15_'+k]=JSON.stringify(v);if(k!=='reg')pieno=false;return true}catch{pieno=true;return false}};
const errore=e=>String(e?.message||e).slice(0,200),sec=ms=>(ms/1000).toFixed(1).replace('.',',')+' s',ora=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),durata=s=>s<90?s+' s':Math.floor(s/60)+' min '+s%60+' s';
/* ---------- registro ---------- */
let R=mem('reg')||[];const nota=t=>{R.push([Date.now(),t]);R=R.slice(-250);mem('reg',R);disegnaReg()};
const disegnaReg=()=>{$('#registro').textContent=R.map(([d,t])=>new Date(d).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})+'  '+t).join('\n')};
$('#copia').onclick=async()=>{const t='Io Ti Vedo prova '+VERSIONE+' · '+(io?.n||'')+'\n'+navigator.userAgent+'\n'+$('#registro').textContent;try{await navigator.clipboard.writeText(t);$('#copia').textContent='Copiato'}catch{getSelection().selectAllChildren($('#registro'));$('#copia').textContent='Testo selezionato: copialo a mano'}};
/* ---------- identità e rete ----------
   La parola della rete sta dopo il cancelletto dell'indirizzo: il sito che ospita la pagina non la riceve. */
const m=location.hash.match(/^#rete=([a-z0-9-]{12,64})$/);if(location.hash)history.replaceState(0,'',location.pathname+location.search);addEventListener('hashchange',()=>location.reload());
// Ogni rete ha contatti e messaggi suoi. La prima usa i nomi di sempre, le altre un suffisso: niente da spostare, niente da perdere.
const altra=m&&mem('io')&&mem('rete')&&mem('rete')!==m[1]?m[1]:null;if(m&&!altra){mem('rete',m[1]);if(!mem('io'))mem('prima',m[1])}if(!mem('prima')&&mem('rete'))mem('prima',mem('rete'));
const rete=mem('rete'),STANZA=rete&&hex(sha256(T('openicq stanza '+rete))).slice(0,32),CHIAVE=rete&&sha256(T('openicq chiave '+rete));
const stanzaDi=r=>hex(sha256(T('openicq stanza '+r))).slice(0,32),KR=(k,r)=>!r||r===mem('prima')?k:k+'_'+stanzaDi(r).slice(0,8),K=k=>KR(k,rete);
const gruppoDi=r=>stanzaDi(r).slice(0,16),GRUPPO=rete&&gruppoDi(rete); // viaggia dentro la busta cifrata: la casella e' una sola, il gruppo lo dice la busta
const reti=()=>[...new Set([rete,mem('prima'),mem('altra'),...(mem('reti')||[])].filter(Boolean))]; // tutti i gruppi di questo telefono, per primo quello aperto
// Per ogni relay: quando ha accettato la copia (su) o la ricevuta (ric). Le versioni fino alla 028 tenevano un solo segno per tutti.
const leggiMsg=()=>(mem(K('msg'))||[]).map(q=>{if(q.da)q.ric=q.ric===1?Object.fromEntries(RELAY.map(x=>[x[0],1])):q.ric||{};else if(!q.su||Array.isArray(q.su)){q.su=Object.fromEntries((q.su||[]).map(n=>[n,q.dep||q.o]));delete q.dep}
  // Fino alla 029 su era la data dell'accettazione. La busta non e' piu' vecchia del messaggio: si parte da li', al peggio si rinnova una volta in piu'.
  if(!q.da&&!q.letto&&!mem(K('schema')))for(const n in q.su)q.su[n]=Math.min(q.su[n],q.o);return q});
const fatto=x=>Object.keys(x).length>0;
// Una ricevuta va lasciata su ogni relay, ma dopo 7 giorni basta quella gia' accettata.
const daConfermare=(q,n)=>!fatto(q.ric)&&(!n||!q.ric[n])||Date.now()-q.r<7*GIORNO*1000&&(n?!q.ric[n]:RELAY.some(x=>!q.ric[x[0]]));
let io=mem('io'),gente=mem(K('gente'))||{},msg=leggiMsg(),aperto=null;
// Si alleggerisce solo la cronologia conclusa: mai un messaggio da consegnare, da leggere o da confermare.
const salva=()=>{const da=msg.length-300;if(da>0)msg=msg.filter((q,i)=>i>=da||(q.da?daConfermare(q)||!q.v:!q.letto));const a=mem(K('gente'),gente),b=mem(K('msg'),msg);return a&&b};
const msgDi=r=>r===rete?msg:mem(KR('msg',r))||[],genteDi=r=>r===rete?gente:mem(KR('gente',r))||{},scrivi=(r,l)=>{if(r!==rete)return mem(KR('msg',r),l);msg=l;return salva()};
/* ---------- Tor e relay ---------- */
const db=(modo,f)=>new Promise((ok,no)=>{const q=indexedDB.open('oicq13',1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onerror=()=>no(q.error);q.onsuccess=()=>{const t=q.result.transaction('x',modo),r=f(t.objectStore('x'));t.oncomplete=()=>{q.result.close();ok(r.result)};t.onabort=()=>no(t.error)}});
let fase='',inizio=0;const di=t=>{if(!fase)inizio=Date.now();fase=t;stato()};
function stato(){const su=canali.filter(c=>c.pronto).length;$('#stato').textContent=pieno?'Memoria del telefono piena: libera spazio':su?`Sei collegato`:fase?fase+' '+durata(Math.round((Date.now()-inizio)/1000)):'';$('#stato').dataset.su=su?1:'';$('#umore').classList.toggle('cerca',!su)}
// Primo ingresso: circa un minuto di scarico che si perde se si esce. Va detto in grande.
let uscito=false,inizioPrima=0,via=0;try{uscito=!!sessionStorage.getItem('oicq15_uscito');sessionStorage.removeItem('oicq15_uscito')}catch{}
function prima(){const v=!!io&&!fermo&&!mem('collegato');$('#prima').hidden=!v;if(!v)return;inizioPrima||=Date.now();const s=Math.round((Date.now()-inizioPrima)/1000);
  $('#primaTesto').textContent=uscito?'Sei uscito e il collegamento è ripartito da capo. Stavolta resta qui.':'Ti sto collegando per la prima volta. Non uscire da questa pagina e non spegnere lo schermo.';
  $('#primaTempo').textContent=s<90?`Di solito basta un minuto · ${durata(s)}`:`Ci vuole un po’ di più, resta ancora qui · ${durata(s)}`;$('#primaBarra').style.width=Math.min(95,s/75*90)+'%'}
// Android taglia il collegamento a chi esce, e l'ingresso interrotto puo' restare appeso per minuti: al ritorno si riparte puliti.
document.addEventListener('visibilitychange',()=>{if(!io||altra||fermo||mem('collegato'))return;if(document.hidden)via=Date.now();else if(via&&Date.now()-via>3000){nota('uscito durante il primo ingresso, ricomincio');try{sessionStorage.setItem('oicq15_uscito','1')}catch{}location.reload()}});
setInterval(()=>{stato();prima()},1000);
let tor_=null;
const tor=()=>tor_??=(async()=>{const t=performance.now();di('Entro in Tor…');const w=await import(new URL('tor/webtor_wasm.js',location.href).href);await w.default();
  let seme;try{seme=await db('readonly',s=>s.get('seme'));const d=seme&&w.describeDirectory(seme);if(d&&(Date.now()>+new Date(d.validUntil)||d.timePeriodAt(Date.now())!==d.timePeriod))seme=undefined}catch{seme=undefined}
  let mb=0;const c=await w.WebtorClient.create({directorySeed:seme,connectionTimeoutMs:600000,onLog:(m,l)=>{if((l==='warn'||l==='error')&&!/HSDir/.test(m))nota('Tor '+l+': '+String(m).slice(0,140))},onDirectoryChange:x=>{mb=x.length/1e6;db('readwrite',s=>s.put(x,'seme')).catch(()=>{})}});
  nota(`entrato in Tor in ${sec(performance.now()-t)} · ${mb?`elenco scaricato, ${mb.toFixed(1)} MB`:'elenco già in memoria'}`);di('Cerco i relay…');return c})().catch(e=>{tor_=null;throw e});
// Dopo una lunga pausa il telefono puo' lasciare un client Tor che sembra vivo ma non porta piu' niente: dopo tre guasti di fila lo si rifa' da capo.
let guasti=0,perche='';async function rifaiTor(){const v=tor_;tor_=null;guasti=0;nota('client Tor bloccato, lo riavvio');try{const c=await v;c?.close?.().catch(()=>{})}catch{}}
const breve=e=>/HTTP 404/.test(e)?'relay spento':/1006|Snowflake|Network/i.test(e)?'ingresso Tor non raggiungibile':/tim(ed|e) ?out|scaduto/i.test(e)?'nessuna risposta':e.slice(0,60);
class Canale{ // un collegamento stabile per relay: riceve in tempo reale e conferma le spedizioni
  constructor(n,u){this.n=n;this.u=u;this.ok=new Map();this.pronto=false;this.mai=true;this.inCorso=false;this.ancora=false;this.attese=new Map()}
  async vivi(){for(let att=4000;!fermo;att=Math.min(att*2,this.mai&&canali.some(c=>c.pronto)?600000:30000)){
    try{const c=await tor(),t=performance.now();this.w=await c.connectWebSocket(this.u,{timeoutMs:60000});
      this.pagine={};this.letti=new Set();this.sentito=Date.now();const rotto=new Promise((_,no)=>this.rompi=no);rotto.catch(()=>{});
      await this.chiedi('q',{kinds:[KIND],'#t':[io.c],limit:300}); // la mia casella
      await this.chiedi('s',{kinds:[KIND],'#t':[STANZA],limit:300}); // le schede della rete, a parte: non tolgono posto ai messaggi
      await this.w.send(JSON.stringify(['REQ','p',{kinds:[VIVO],'#t':[STANZA],since:Math.floor(Date.now()/1000)-60}])); // presenza a parte: se il relay la rifiuta, i messaggi passano lo stesso
      for(;;){const x=await Promise.race([this.w.receive(),rotto]);this.sentito=Date.now();if(fermo){this.pronto=false;this.w.close().catch(()=>{});return}if(!x)throw Error('collegamento chiuso');if(x.type!=='text')continue;let j;try{j=JSON.parse(x.text)}catch{continue}
        if(j[0]==='EVENT'&&j[2]){const g=this.pagine[j[1]];if(g&&!this.letti.has(j[2].id)){this.letti.add(j[2].id);g.nuovi++;g.old=Math.min(g.old,j[2].created_at)}arriva(j[2],this.n)}
        else if(j[0]==='OK'){this.ok.get(j[1])?.([j[2],j[3]]);this.ok.delete(j[1])}
        else if(j[0]==='CLOSED'&&j[1]==='p')nota(`relay ${this.n}: presenza rifiutata, ${j[2]}`);
        else if(j[0]==='NOTICE')nota(`relay ${this.n} avverte: ${String(j[1]).slice(0,120)}`);
        else if(j[0]==='CLOSED'&&j[1]!=='q')nota(`relay ${this.n}: lettura ${j[1]} rifiutata, ${j[2]}`);
        else if(j[0]==='CLOSED')throw Error('lettura rifiutata: '+j[2]);
        else if(j[0]==='EOSE'&&j[1]==='q'){att=4000;guasti=0;perche='';this.pronto=true;this.mai=false;if(!mem('collegato')){mem('collegato',1);striscia();prima()}nota(`relay ${this.n}: collegato in ${sec(performance.now()-t)}`);stato();disegna();batti();this.svuota();this.altre('q')}
        else if(j[0]==='EOSE')this.altre(j[1])}}
    catch(e){nota(`relay ${this.n}: ${this.pronto?'':'ERRORE '}${/HTTP 404/.test(errore(e))?'non pubblicato nella rete Tor, spento o irraggiungibile':errore(e)}`);if(!canali.some(c=>c!==this&&c.pronto)){if(!/HTTP 404/.test(errore(e))||!perche)perche=breve(errore(e));fase='';di(`Non collegato (${perche}), riprovo…`);if(!this.pronto&&tor_&&!/HTTP 404/.test(errore(e))&&++guasti>=3)rifaiTor()}}
    this.pronto=false;for(const f of this.ok.values())f([false,'collegamento perso']);this.ok.clear();this.w?.close?.().catch(()=>{});stato();await Promise.race([dorme(att),new Promise(r=>this.sveglia=r)])}}
  chiedi(id,f){this.pagine[id]={f,nuovi:0,old:Infinity,giro:0};return this.w.send(JSON.stringify(['REQ',id,f]))}
  // Un relay restituisce al massimo un certo numero di buste: si torna indietro finche' ne escono di nuove.
  altre(id){const g=this.pagine[id];if(!g)return;const base=id[0],vecchia=base+'_';if(id===vecchia)this.w.send(JSON.stringify(['CLOSE',id])).catch(()=>{});delete this.pagine[id];
    if(!g.nuovi||g.giro>40)return;this.chiedi(vecchia,{...g.f,until:g.old}).catch(()=>{});this.pagine[vecchia].giro=g.giro+1}
  // Dopo il letargo un collegamento puo' sembrare vivo e non portare piu' niente: gli si fa una domanda, e se tace lo si rifa'.
  polso(){if(!this.pronto||this.sonda||Date.now()-this.sentito<20000)return;const t=Date.now();this.w.send(JSON.stringify(['REQ','b',{ids:['0'.repeat(64)],limit:1}])).catch(e=>this.rompi(e));
    this.sonda=setTimeout(()=>{this.sonda=0;if(this.sentito>=t||!this.pronto)return;if(Date.now()-t>40000)return this.polso();guasti=2;this.rompi(Error('collegamento muto, lo rifaccio'))},25000)}
  manda(ev){if(!this.pronto)return Promise.resolve([false,'non collegato']);return new Promise(ok=>{const fine=x=>{clearTimeout(t);if(this.ok.get(ev.id)===fine)this.ok.delete(ev.id);ok(x)},t=setTimeout(()=>fine([false,'nessuna conferma']),60000);this.ok.set(ev.id,fine);
    Promise.resolve(this.w.send(JSON.stringify(['EVENT',ev]))).catch(e=>fine([false,errore(e)]))})}
  // Ogni relay ha la sua coda: uno lento o arrivato tardi non ferma gli altri e riceve anche cio' che si era perso.
  // Chi viene rifiutato aspetta da solo, sempre piu' a lungo: 8 s, 16 s... fino a 10 minuti. Gli altri passano.
  async svuota(){if(!this.pronto||fermo)return;if(this.inCorso){this.ancora=true;return}this.inCorso=true;clearTimeout(this.timer);const A=this.attese;
    try{do{this.ancora=false;for(const l of lavori(this.n)){if(!this.pronto||fermo)return;const a=A.get(l.id);if(!l.serve()||a&&Date.now()<a.dopo)continue;
        const ev=l.ev(),[ok,motivo]=await this.manda(ev);if(fermo)return;if(ok){A.delete(l.id);l.fatto(ev);continue}if(!this.pronto)return;
        const ms=Math.min(600000,a?a.ms*2:8000);A.set(l.id,{ms,dopo:Date.now()+ms,motivo});if(a?.motivo!==motivo)nota(`${l.che}: ${this.n} non accetta, ${motivo}`);if(motivo==='nessuna conferma')break}}while(this.ancora)}
    finally{this.inCorso=false;if(this.pronto&&!fermo&&A.size){const vivi=new Set(lavori(this.n).map(l=>l.id));for(const id of A.keys())if(!vivi.has(id))A.delete(id);
      if(A.size)this.timer=setTimeout(()=>this.svuota(),Math.max(50,Math.min(...[...A.values()].map(a=>a.dopo))-Date.now()))}}}}
const canali=RELAY.map(r=>new Canale(...r));
const busta=(dest,testo,chiave,sk)=>{const t=Math.floor(Date.now()/1000);return finalizeEvent({kind:KIND,created_at:t,tags:[['t',dest],['expiration',String(t+7*GIORNO)]],content:nip44.encrypt(testo,chiave)},sk)};
const perLui=(g,interno)=>{const e=generateSecretKey();return busta(g.c,JSON.stringify({...interno,g:GRUPPO}),nip44.getConversationKey(e,g.k),e)}; // chiave esterna usa e getta: il relay non vede chi scrive
/* ---------- arrivi ---------- */
const visti=new Set(mem(K('visti'))||[]);const visto=id=>{visti.add(id);mem(K('visti'),[...visti].slice(-1500))};
function arriva(ev,via){if(!ev||visti.has(ev.id)&&ev.tags.some(t=>t[1]===io.c))return;if(!verifyEvent(ev))return;
  if(ev.kind===VIVO){let s;try{s=JSON.parse(nip44.decrypt(ev.content,CHIAVE))}catch{return}
    if(ev.pubkey===io.k||Math.abs(Date.now()/1000-ev.created_at)>300)return;const v=vivi[ev.pubkey];if(v&&(v.c>ev.created_at||v.c===ev.created_at&&v.s===s.s))return;const nuovo=!inLinea(ev.pubkey);
    vivi[ev.pubkey]={t:s.s==='via'?0:Date.now(),c:ev.created_at,s:UMORI[s.s]?s.s:'si'};if(nuovo&&s.s!=='via'){batti();if(gente[ev.pubkey])suono('entra')}disegna();return}
  if(ev.tags.some(t=>t[0]==='t'&&t[1]===STANZA)){let s;try{s=JSON.parse(nip44.decrypt(ev.content,CHIAVE))}catch{return}
    if(s.k!==ev.pubkey||s.k===io.k||typeof s.n!=='string'||!/^[0-9a-f]{32}$/.test(s.c))return;const g=gente[s.k];if(g&&g.d>=ev.created_at)return;
    gente[s.k]={k:s.k,n:s.n.slice(0,30),c:s.c,d:ev.created_at};salva();if(!g)nota('contatto trovato: '+gente[s.k].n);disegna();stato();spedisciTutto();return}
  let x;try{x=JSON.parse(nip44.decrypt(ev.content,nip44.getConversationKey(daHex(io.s),ev.pubkey)))}catch{return}
  if(!x||!verifyEvent(x)||!x.tags.some(t=>t[0]==='p'&&t[1]===io.k))return;if(x.kind!==14&&x.kind!==15)return visto(ev.id);
  // Il gruppo sta nel messaggio firmato (dalla 030) o accanto, nella busta (dalla 031, anche per i messaggi scritti prima).
  const di=x.pubkey,gr=x.tags.find(t=>t[0]==='g')?.[1]||x.g,tutte=reti(),noti=tutte.filter(r=>genteDi(r)[di]),suo=q=>q.id===x.id&&q.da;
  if(gr&&!tutte.some(r=>gruppoDi(r)===gr))return visto(ev.id);
  if(x.kind===15){for(const r of tutte){const l=msgDi(r),y=l.find(q=>q.id===x.content&&q.con===di&&!q.da);if(!y)continue;
      if(!y.letto){y.letto=Date.now();if(!scrivi(r,l)){delete y.letto;stato();return}nota(`CONSEGNATO a ${genteDi(r)[di]?.n} · ${durata(Math.round((y.letto-y.o)/1000))} dopo l’invio`);disegna()}return visto(ev.id)}
    if(noti.length)visto(ev.id);else attesa.push([ev,via]);return}
  // Senza indicazione, da chi sta in piu' gruppi: va nel primo, perche' chi scrive cosi' usa una versione di quando il gruppo era uno solo.
  const dove=tutte.find(r=>msgDi(r).some(suo)),qui=gr?tutte.find(r=>gruppoDi(r)===gr):dove??(noti.length<2?noti[0]:noti.find(r=>r===mem('prima'))??noti[0]),g=qui&&genteDi(qui)[di];
  if(!g){attesa.push([ev,via]);return}
  let l=msgDi(qui),q=l.find(q=>q.id===x.id);
  if(q){if(q.da){if(gr)delete q.amb;q.ric={};buste.delete('r'+q.id);if(!scrivi(qui,l))return}visto(ev.id);if(qui===rete){disegna();spedisciTutto()}return} // rispedito: la conferma si era persa
  const ms=+x.tags.find(t=>t[0]==='ms')?.[1],o=ms>0&&ms<9e12?ms:x.created_at*1000,era=dove&&msgDi(dove).find(suo);
  q={id:x.id,con:di,t:x.content.slice(0,2000),o,r:era?.r||Date.now(),...(gr?{g:gr}:{}),da:1,via,ric:{},...(era?.v?{v:1}:{}),...(!gr&&noti.length>1?{amb:1}:{})};
  if(!scrivi(qui,[...l,q])){if(qui===rete)msg=msg.filter(z=>z!==q);nota('memoria piena: messaggio non salvato, resta sul relay');stato();return}
  if(era)scrivi(dove,msgDi(dove).filter(z=>!suo(z))); // una versione vecchia l'aveva messo nel gruppo sbagliato
  // prima salvato, poi segnato come visto, poi confermato. La conferma di un altro gruppo parte quando lo si apre.
  visto(ev.id);if(qui!==rete)mem(KR('visti',qui),[...(mem(KR('visti',qui))||[]),ev.id].slice(-1500));
  mem(KR('tolti',qui),(mem(KR('tolti',qui))||[]).filter(k=>k!==di));if(!era)suono('arrivo');
  nota(`MESSAGGIO RICEVUTO da ${g.n} via ${via} · ${qui===rete?'':'per un altro gruppo · '}${sec(performance.now())} dopo l’apertura · ${durata(Math.max(0,Math.round((Date.now()-o)/1000)))} dopo l’invio`);posta();disegna();
  if(qui===rete)spedisciTutto()}
const attesa=[];
/* ---------- invio ---------- */
// Sul relay una copia dura 7 giorni: finche' non risulta consegnata, chi scrive la rinnova alla prima apertura dopo 5.
const RINNOVO=(+Q0.get('rinnovo')||5*GIORNO)*1000,copia=q=>Math.max(0,...Object.values(q.su));
const interno=y=>finalizeEvent({kind:14,created_at:Math.floor(y.o/1000),tags:[['p',y.con],['ms',String(y.o)],...(y.g?[['g',y.g]]:[])],content:y.t},daHex(io.s)); // stesso contenuto, stesso id: chi lo ha gia' non lo vede doppio
// La stessa busta per tutti i relay: chi riceve da due la riconosce come una sola.
const buste=new Map(),imbusta=(id,crea)=>{const b=buste.get(id);if(b&&Date.now()-b.created_at*1000<RINNOVO)return b;const ev=crea();buste.set(id,ev);return ev}; // su[n] e' la data della busta, non dell'accettazione: la scadenza corre da li'
// Cio' che manca su un relay, riletto dalla memoria a ogni giro.
function lavori(n){const l=[],k=K('scheda_'+n),scheda=()=>Math.abs(Date.now()-(mem(k)||0))>GIORNO*1000;
  if(scheda())l.push({id:'scheda',che:'presentazione',serve:scheda,ev:()=>imbusta('scheda'+Math.floor(Date.now()/864e5),()=>busta(STANZA,JSON.stringify({n:io.n,k:io.k,c:io.c}),CHIAVE,daHex(io.s))),fatto(){mem(k,Date.now());nota('presentato alla rete su '+n)}});
  for(const y of msg){const g=gente[y.con];if(!g)continue;
    if(!y.da){const serve=()=>!y.letto&&!(Date.now()-(y.su[n]||0)<RINNOVO);if(serve())l.push({id:'m'+y.id,che:'messaggio',serve,ev:()=>imbusta(y.id,()=>perLui(g,interno(y))),fatto(ev){const prima=!fatto(y.su),rinnovo=y.su[n];y.su[n]=ev.created_at*1000;salva();nota(prima?`copia accettata da ${n} dopo ${sec(Date.now()-y.o)}`:rinnovo?'messaggio non ancora consegnato, copia rinnovata su '+n:'altra copia su '+n);disegna()}})}
    else{const serve=()=>daConfermare(y,n);if(serve())l.push({id:'r'+y.id,che:'conferma',serve,ev:()=>imbusta('r'+y.id,()=>perLui(g,finalizeEvent({kind:15,created_at:Math.floor(Date.now()/1000),tags:[['p',g.k],...(y.g?[['g',y.g]]:[])],content:y.id},daHex(io.s)))),fatto(){y.ric[n]=Date.now();salva()}})}}
  return l}
function spedisciTutto(){if(fermo)return;for(const x of attesa.splice(0))if(!visti.has(x[0].id))arriva(...x);for(const c of canali)c.svuota()}
/* ---------- presenza ----------
   Un battito al minuto finche' la pagina e' visibile: passa dal relay ma non viene conservato. */
const vivi={},UMORI={si:'In linea',assente:'Assente',occupato:'Occupato',invisibile:'Invisibile'},inLinea=k=>Date.now()-(vivi[k]?.t||0)<150000;let umore=mem('umore')||'si';if(!UMORI[umore])umore='si';
let ultimo=0;function batti(via){if(fermo||!io||umore==='invisibile'&&!via)return;if(!via&&Date.now()-ultimo<1500){clearTimeout(batti.t);batti.t=setTimeout(batti,1600);return}ultimo=Date.now();
  const ev=finalizeEvent({kind:VIVO,created_at:Math.floor(Date.now()/1000),tags:[['t',STANZA]],content:nip44.encrypt(JSON.stringify({s:via===true?'via':umore}),CHIAVE)},daHex(io.s));for(const c of canali)if(c.pronto)c.manda(ev)}
setInterval(()=>{if(!io||fermo)return;if(!document.hidden){batti();canali.forEach(c=>{c.polso();c.svuota()})}disegna()},60000);
/* ---------- suoni ----------
   Originali, generati qui. Solo a pagina aperta e visibile; con lo stato Occupato si tace. */
let ac=null;addEventListener('pointerdown',()=>{try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}});
function colpo(q,f,f2,d,v,tipo='triangle'){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+q;o.type=tipo;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
const SUONI={arrivo(){for(const q of[0,.13,.34])colpo(q,q===.34?330:240,q===.34?210:130,.11,.5)},entra(){colpo(0,392,400,.16,.16,'sine');colpo(.12,587,600,.28,.18,'sine')},invio(){colpo(0,900,1500,.05,.1,'square')}};
function suono(n){if(document.hidden||umore==='occupato')return;document.documentElement.dataset.suono=n;if(ac?.state==='running')SUONI[n]()}
/* ---------- schermo ---------- */
const nodo=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
// Il numero e' un'etichetta ricavata dalla chiave: comodo da leggere, ma a garantire l'identita' e' la chiave.
const numero=k=>String(100000000+Number(BigInt('0x'+hex(sha256(daHex(k))).slice(0,16))%900000000n)).replace(/(...)(...)(...)/,'$1-$2-$3');
const COL={si:['#ffd34d','#e8a51c'],assente:['#f3e7bd','#b9a25a'],occupato:['#f08a72','#b23a22'],invisibile:['#cfe0ee','#6d8ba3'],via:['#b9b7ad','#8d8b80']};
const lampada=u=>{const[a,b]=COL[u]||COL.via,d=document.createElement('template');d.innerHTML=`<svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true"><path d="M6 5a4 4 0 0 1 8 0" fill="none" stroke="#3c3b35" stroke-width="1.6"/><path d="M4 5h12l1.5 3h-15z" fill="#3c3b35"/><path d="M4 8h12v10H4z" fill="${a}" stroke="#3c3b35" stroke-width="1.4"/><path d="M10 10c2 2.4 2.6 3.500 2.600 4.700a2.600 2.600 0 0 1-5.200 0C7.400 13.500 8 12.400 10 10z" fill="${b}"/><path d="M3 18h14v3H3z" fill="#3c3b35"/></svg>`;return d.content.firstChild};
const busta_=()=>{const d=document.createElement('template');d.innerHTML='<svg class="busta" width="22" height="16" viewBox="0 0 22 16" role="img" aria-label="Messaggio nuovo"><path d="M1 1h20v14H1z" fill="#fff" stroke="#3c3b35" stroke-width="1.5"/><path d="M1 1l10 8L21 1" fill="none" stroke="#3c3b35" stroke-width="1.5"/></svg>';return d.content.firstChild};
const dice=y=>y.letto?'Consegnato':!fatto(y.su)?'Solo su questo telefono, non chiudere':Date.now()-copia(y)>7*GIORNO*1000?'Copia scaduta, la rinnovo appena mi collego':'Copia cifrata sul relay, puoi chiudere';
// Ogni contatto ha la sua bozza, conservata anche se Android chiude la pagina.
const bozze=mem(K('bozze'))||{};let mostrato=null;const tieni=()=>{if(!mostrato)return;const t=$('#testo').value;if(t)bozze[mostrato]=t;else delete bozze[mostrato];mem(K('bozze'),bozze)};$('#testo').addEventListener('input',tieni);
function cambiaChat(){if(mostrato===aperto)return;mostrato=aperto;$('#testo').value=bozze[aperto]||'';nonSicuro()}
let sicuro=0,timerTogli;function nonSicuro(){clearTimeout(timerTogli);sicuro=0;$('#togli').textContent='Togli'}
const quando=q=>Math.min(q.o,q.r||q.o); // un telefono con l'orologio avanti non tiene i suoi messaggi in fondo
let ultima='';
function disegna(){if(fermo||!io)return;const stat=k=>inLinea(k)?vivi[k].s:'via',tutti=Object.values(gente),tolti=mem(K('tolti'))||[],stesso=n=>n.trim().toLowerCase(),omonimo=g=>stesso(g.n)===stesso(io.n)||tutti.some(x=>x.k!==g.k&&!tolti.includes(x.k)&&stesso(x.n)===stesso(g.n)),l=tutti.filter(g=>!tolti.includes(g.k)).sort((a,b)=>a.n.localeCompare(b.n)),nuovi=k=>msg.filter(q=>q.con===k&&q.da&&!q.v).length;
  cambiaChat();const g=gente[aperto];let c=0;$('#chat').hidden=!g;$('#dentro').classList.toggle('parla',!!g);
  if(g){const box=$('#msg'),basso=box.scrollHeight-box.scrollTop-box.clientHeight<60||box.dataset.k!==g.k;$('#conChi').textContent=g.n+' · '+(UMORI[stat(g.k)]||'Non in linea');$('#suoNumero').textContent=numero(g.k);$('#etichetta').textContent='Messaggio per '+g.n;
    const mm=msg.filter(q=>q.con===g.k).sort((a,b)=>quando(a)-quando(b)).map(y=>{if(y.da&&!y.v&&!document.hidden){y.v=1;c=1}const p=nodo('p','',y.da?'suo':'mio');p.append(nodo('b',(y.da?g.n:io.n)+' ('+ora(y.o)+')'),nodo('span',y.t),nodo('small',y.da?'arrivato '+ora(y.r)+(y.amb?' · forse dell’altro gruppo':''):dice(y)));return p});
    box.replaceChildren(...mm);box.dataset.k=g.k;if(basso)box.scrollTop=1e9}
  if(c)salva();
  const tot=l.reduce((n,g)=>n+nuovi(g.k),0);document.title=(tot?`(${tot}) `:'')+'Io Ti Vedo';
  const firma=JSON.stringify([l.map(g=>[g.k,g.n,stat(g.k),nuovi(g.k),omonimo(g)]),aperto,umore]);if(firma===ultima)return;ultima=firma;
  const riga=g=>{const u=stat(g.k),n=nuovi(g.k),b=nodo('button','','riga'+(u==='via'?' via':'')+(n?' nuovo':'')+(g.k===aperto?' qui':''));const no=nodo('span',g.n,'no');if(omonimo(g))no.append(nodo('small',numero(g.k)));b.append(lampada(u),no);if(u==='assente'||u==='occupato')b.append(nodo('small',UMORI[u]));if(n)b.append(busta_());b.onclick=()=>{history[history.state?.chat?'replaceState':'pushState']({chat:1},'');aperto=g.k;disegna();if(matchMedia('(min-width:720px)').matches)$('#testo').focus()};return b};
  const su=l.filter(g=>stat(g.k)!=='via'),giu=l.filter(g=>stat(g.k)==='via');
  $('#gente').replaceChildren(...(su.length?[nodo('p',`In linea (${su.length})`,'gr'),...su.map(riga)]:[]),...(giu.length?[nodo('p',`Non in linea (${giu.length})`,'gr'),...giu.map(riga)]:[]));$('#vuoto').hidden=l.length>0||!mem('collegato');
  $('#umore').replaceChildren(lampada(umore),nodo('span',UMORI[umore]))}
$('#umore').onclick=()=>{const m=$('#menu');m.hidden=!m.hidden;$('#umore').setAttribute('aria-expanded',!m.hidden)};
$('#menu').replaceChildren(...Object.entries(UMORI).map(([u,t])=>{const b=nodo('button','');b.append(lampada(u),nodo('span',t));b.onclick=()=>{umore=u;mem('umore',u);$('#menu').hidden=true;$('#umore').setAttribute('aria-expanded','false');batti(u==='invisibile');disegna()};return b}));
document.addEventListener('click',e=>{if(!e.target.closest('.giu'))$('#menu').hidden=true});
/* ---------- prova dei relay ----------
   Per ogni candidato: lascia una busta vuota in due formati, chiude, riapre e controlla che ci sia ancora. */
const CANDIDATI=["2jsnlhfnelig5acq6iacydmzdbdmg7xwunm4xl6qwbvzacw4lwrjmlyd", "35vr3xigzjv2xyzfyif6o2gksmkioppy4rmwag7d4bqmwuccs2u4jaid", "7imqzy3ui3gpn4fdsvefaqjrs4zqvytm33h5jmcmzbfc2hmm4qhy2iad", "bitcoinr6de5lkvx4tpwdmzrdfdpla5sya2afwpcabjup2xpi5dulbad", "dmw5wbawyovz7fcahvguwkw4sknsqsalffwctioeoqkvvy7ygjbcuoad", "girwot2koy3kvj6fk7oseoqazp5vwbeawocb3m27jcqtah65f2fkl3yd", "gnostr2jnapk72mnagq3cuykfon73temzp77hcbncn4silgt77boruid", "gp5kiwqfw7t2fwb3rfts2aekoph4x7pj5pv65re2y6hzaujsxewanbqd", "nerostrrgb5fhj6dnzhjbgmnkpy2berdlczh6tuh2jsqrjok3j4zoxid", "nfrelay6saohkmipikquvrn6d64dzxivhmcdcj4d5i7wxis47xwsriyd", "nostrland2gdw7g3y77ctftovvil76vquipymo7tsctlxpiwknevzfid", "nostrnetl6yd5whkldj3vqsxyyaq3tkuspy23a3qgx7cdepb4564qgqd", "nostrwinemdptvqukjttinajfeedhf46hfd5bz2aj2q5uwp7zros3nad", "ollw6hjffdzgwonwlj2tfzza3uvzwxqfk6vgnvtdyqgptp2ojuqnt5id", "oxtrdevav64z64yb7x6rjg4ntzqjhedm5b5zjqulugknhzr46ny2qbad", "pemgkkqjqjde7y2emc2hpxocexugbixp42o4zymznil6zfegx5nfp4id", "pzfw4uteha62iwkzm3lycabk4pbtcr67cg5ymp5i3xwrpt3t24m6tzad:81", "skzzn6cimfdv5e2phjc4yr5v7ikbxtn5f7dkwn5c7v47tduzlbosqmqd", "sovbitgz5uqyh7jwcsudq4sspxlj4kbnurvd3xarkkx2use3k6rlibqd", "sovbitm2enxfr5ot6qscwy5ermdffbqscy66wirkbsigvcshumyzbbqd", "westbtcebhgi4ilxxziefho6bqu5lqwa5ncfjefnfebbhx2cwqx5knyd", "winefiltermhqixxzmnzxhrmaufpnfq3rmjcl6ei45iy4aidrngpsyid", "wineinboxkayswlofkugkjwhoyi744qvlzdxlmdvwe7cei2xxy4gc6ad", "xvgox2zzo7cfxcjrd2llrkthvjs5t7efoalu34s6lmkqhvzvrms6ipyd", "ghaven2hi3qn2riitw7ymaztdpztrvmm337e2pgkacfh3rnscaoxjoad/inbox", "ghaven2hi3qn2riitw7ymaztdpztrvmm337e2pgkacfh3rnscaoxjoad/chat", "5gubskfiukmrqzxl7by6rernvgj24gdw22isib3qygz5ld5crqciqtyd", "agwwuih4l66mb6oxnqk42lfsubhatux3bmcnpmki6cd7nmx5lz2ys6yd", "ht2jgnqgg5qhv4in34yiaglvxr53v23jkgr3yrynekdceblcizuwotqd", "paqnvs7eqxwckk7ohejsfv4lrr77jsiirkfooy4nlq2gulmxoajhlhqd", "ssyf3dvngi4vr74gdcsyuvubv4qoyxhkymbslxiuk67rruyk6i3taoyd", "y44niidtm5ukbnsgij5y2sdtmtwve7d5j52egzlx5p6xkdr3rmw2fhqd", "yhfjs2l3jeph72ddghzvwfcnmtm7w3pduao4wrpucirhyu2s54dxepid"].map(x=>'ws://'+x.slice(0,56)+'.onion'+x.slice(56));
async function dialogo(c,u,f){const w=await c.connectWebSocket(u,{timeoutMs:45000});try{return await f(w,async g=>{const fine=dorme(20000).then(()=>null);for(;;){const x=await Promise.race([w.receive(),fine]);if(!x)return null;if(x.type!=='text')continue;let j;try{j=JSON.parse(x.text)}catch{continue}const v=g(j);if(v!==undefined)return v}})}finally{w.close().catch(()=>{})}}
async function provaRelay(c,u){const sk=generateSecretKey(),t=Math.floor(Date.now()/1000),a=getPublicKey(generateSecretKey()),testo=nip44.encrypt('prova',crypto.getRandomValues(new Uint8Array(32))),ev=[KIND,1059].map(k=>finalizeEvent({kind:k,created_at:t,tags:[k===1059?['p',a]:['t',a.slice(0,32)],['expiration',String(t+7*GIORNO)]],content:testo},sk)),esito=[];
  await dialogo(c,u,async(w,leggi)=>{for(const e of ev){await w.send(JSON.stringify(['EVENT',e]));esito.push(await leggi(j=>j[0]==='OK'&&j[1]===e.id?(j[2]===true?'ok':'no: '+String(j[3]).slice(0,60)):undefined)??'no: nessuna conferma')}});
  if(esito.includes('ok'))await dialogo(c,u,async(w,leggi)=>{const tr=new Set();await w.send(JSON.stringify(['REQ','r',{ids:ev.map(e=>e.id)}]));await leggi(j=>{if(j[0]==='EVENT'&&j[2])tr.add(j[2].id);if(j[0]==='CLOSED'){tr.no=j[2];return 1}if(j[0]==='EOSE')return 1});ev.forEach((e,i)=>{if(esito[i]==='ok')esito[i]=tr.has(e.id)?'CONSERVA':'accetta ma non restituisce'+(tr.no?': '+String(tr.no).slice(0,50):'')})});
  return esito}
$('#provaRelay').onclick=async()=>{const b=$('#provaRelay');b.disabled=true;let luce2,fatti=0,buoni=0;try{luce2=await navigator.wakeLock?.request('screen')}catch{}
  const conta=()=>{b.textContent=`Provati ${fatti} di ${CANDIDATI.length}, buoni ${buoni}`};conta();
  try{const c=await tor(),q=[...CANDIDATI];nota('prova dei relay: inizio');
    await Promise.all([0,1,2].map(async()=>{for(let u;u=q.shift();){const n=u.slice(5,14);let r;for(let g=0;g<2&&!r;g++)try{r=await provaRelay(c,u)}catch(e){const m=errore(e);if(g||/404/.test(m)){r=[breve(m)]}}
      fatti++;if(r.includes('CONSERVA'))buoni++;nota(`relay ${n}: ${r.length===2?'nostro '+r[0]+' · standard '+r[1]:r[0]}`);conta()}}));nota(`prova dei relay: fine, buoni ${buoni} su ${CANDIDATI.length}`)}
  catch(e){nota('prova dei relay: ERRORE '+errore(e))}
  luce2?.release().catch(()=>{});b.disabled=false;b.textContent=`Fatto: buoni ${buoni}. Ora copia i risultati`};
$('#apriDiario').onclick=()=>{if(!history.state?.chat)history.pushState({chat:1},'');$('#diario').hidden=false};$('#x').onclick=()=>{$('#diario').hidden=true};
// Il tasto Indietro di Android torna ai contatti invece di chiudere la finestra.
addEventListener('popstate',()=>{$('#diario').hidden=true;aperto=null;disegna()});// Togliere un contatto lo nasconde soltanto qui. Se scrive di nuovo, ricompare.
$('#togli').onclick=()=>{if(!sicuro){sicuro=1;$('#togli').textContent='Sicuro?';timerTogli=setTimeout(nonSicuro,4000);return}nonSicuro();mem(K('tolti'),[...new Set([...(mem(K('tolti'))||[]),aperto])]);nota('contatto tolto dalla lista');$('#indietro').click()};
$('#indietro').onclick=()=>{if(history.state?.chat)history.back();else{aperto=null;disegna()}};$('#usaQui').onclick=()=>location.reload();
$('#testo').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(hover:hover)').matches){e.preventDefault();$('#modulo').requestSubmit()}};
$('#modulo').onsubmit=e=>{e.preventDefault();const t=$('#testo').value.trim(),g=gente[aperto];if(!t||!g)return;const y={con:g.k,t:t.slice(0,2000),o:Date.now(),g:GRUPPO,su:{}};y.id=interno(y).id;msg.push(y);if(!salva()){msg.pop();stato();return}suono('invio');$('#testo').value='';tieni();nota('messaggio scritto a '+g.n);disegna();spedisciTutto()};
/* ---------- icona, inviti, aggiornamenti: tutto senza istruzioni ---------- */
// Se la pagina ha cambiato indirizzo, l'app va riproposta: quella installata prima era un'altra.
const percorso=location.pathname.replace(/index\.html$/,'');
if(mem('percorso')!==percorso){if(mem('percorso')||/open-itv/i.test(percorso)){mem('niente',null);mem('installata',null);R=R.filter(x=>x[1]!=='icona installata')}mem('percorso',percorso)}
const comeApp=()=>matchMedia('(display-mode: standalone)').matches;let invito=null;
const chiediIcona=async()=>{const i=invito;if(!i)return;invito=null;try{await i.prompt();const{outcome}=await i.userChoice;nota('icona: '+(outcome==='accepted'?'accettata':'rifiutata'))}catch(e){nota('icona: '+errore(e))}striscia()};
// Installata ma ancora nella scheda del browser: un tocco passa alla finestra dell'app.
const installata=()=>!!mem('installata')||R.some(x=>x[1]==='icona installata');
function apriApp(){nota('passo alla finestra di Io Ti Vedo');location.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end'}
function striscia(){if(!mem('collegato')){$('#icona').hidden=true;return} // prima il collegamento: uscire dalla pagina adesso lo farebbe ripartire da zero
  if(installata()&&!comeApp()&&io){$('#icona').hidden=false;$('#mettiIcona').hidden=false;$('#mettiIcona').textContent='Apri';$('#iconaTesto').textContent='È già fra le tue app';return}$('#mettiIcona').textContent='Installa';const f=/Firefox\//.test(navigator.userAgent)&&/Android/.test(navigator.userAgent),no=comeApp()||mem('niente')||!io;$('#icona').hidden=no||!(invito||f);$('#mettiIcona').hidden=!invito;$('#iconaTesto').textContent=invito?'Tienila tra le tue app':'Per avere l’icona: menu ⋮ di Firefox, poi Installa'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invito=e;if(mem('installata')){mem('installata',null);R=R.filter(x=>x[1]!=='icona installata');mem('reg',R)}striscia()});addEventListener('appinstalled',()=>{nota('icona installata');mem('installata',1);striscia()});
$('#mettiIcona').onclick=()=>installata()?apriApp():chiediIcona();$('#nienteIcona').onclick=()=>{mem('niente',1);if(installata())$('#icona').hidden=true;else striscia()};
$('#invita').onclick=async()=>{const url=new URL('index.html',location.href).href+'#rete='+rete /* col nome del file: l'indirizzo corto su GitHub a volte da' 404 */,b=$('#invita');try{if(navigator.share)await navigator.share({title:'Io Ti Vedo',text:'Scrivimi su Io Ti Vedo:',url});else{await navigator.clipboard.writeText(url);b.textContent='Link copiato';setTimeout(()=>b.textContent='Invita',2500)}}catch{}};
let ultimoControllo=0;async function aggiorna(){if(fermo||document.hidden||Date.now()-ultimoControllo<300000)return;ultimoControllo=Date.now();try{const x=await fetch('versione.txt?'+Date.now(),{cache:'no-store'});if(!x.ok)return;const v=(await x.text()).trim();if(!/^[0-9a-z]{1,12}$/.test(v)||v===VERSIONE||sessionStorage.oicqV===v)return;
  if($('#testo').value||canali.some(c=>c.inCorso)&&msg.some(q=>!q.da&&!fatto(q.su))){ultimoControllo=0;return}sessionStorage.oicqV=v;nota('versione '+v+' disponibile, aggiorno');location.replace(location.pathname+'?v='+v)}catch{}}
setInterval(aggiorna,60000);
/* ---------- ingresso ---------- */
// Io Ti Vedo non manda avvisi. Chi aveva provato le versioni con il trillo viene ripulito qui.
async function ripulisci(){try{for(const g of await navigator.serviceWorker?.getRegistrations()||[]){if(!g.scope.startsWith(new URL('.',location.href).href))continue;await(await g.pushManager?.getSubscription())?.unsubscribe();await g.unregister();nota('avvisi rimossi')}}catch(e){nota('pulizia avvisi: '+errore(e))}
  if(io?.push){delete io.push;mem('io',io);RELAY.forEach(x=>mem(K('scheda_'+x[0]),null))}for(const g of Object.values(gente)){delete g.e;delete g.p;delete g.a}if(salva()&&!mem(K('schema')))mem(K('schema'),2)}
let luce;const accendi=async()=>{try{luce=await navigator.wakeLock?.request('screen')}catch{}};
function parti(){$('#ingresso').hidden=true;$('#dentro').hidden=false;$('#nome').textContent='Tu: '+io.n;$('#numero').textContent=numero(io.k);disegna();di('Avvio…');accendi();canali.forEach(c=>c.vivi());prima();striscia();aggiorna();navigator.storage?.persist?.().catch(()=>{})}
$('#entra').onsubmit=e=>{e.preventDefault();const n=$('#mioNome').value.trim();if(!n)return;$('#entra button').disabled=true;const s=generateSecretKey();io={n:n.slice(0,30),s:hex(s),k:getPublicKey(s),c:hex(crypto.getRandomValues(new Uint8Array(16)))};mem('io',io);nota('entrato come '+io.n);parti()};
document.addEventListener('visibilitychange',()=>{if(altra)return;nota(document.hidden?'pagina nascosta':'pagina visibile');if(document.hidden)batti(true);else{aggiorna();batti();canali.forEach(c=>c.polso());if(!canali.some(c=>c.pronto))canali.forEach(c=>c.sveglia?.());disegna();accendi()}});
if(history.state||location.search)history.replaceState(null,'',location.pathname);disegnaReg();
const vai=x=>{mem('reti',[...new Set([...reti(),x])]);mem('altra',rete);mem('rete',x);location.replace(location.pathname)};
// Il numero sul tasto conta i messaggi non letti che stanno davvero negli altri gruppi.
function posta(){const altre=reti().filter(r=>r!==rete),con=altre.map(r=>[r,msgDi(r).filter(q=>q.da&&!q.v).length]),n=con.reduce((a,c)=>a+c[1],0),va=con.find(c=>c[1])?.[0]||altre.find(r=>r===mem('altra'))||altre[0],b=$('#cambiaRete');
  b.hidden=!va;b.onclick=()=>vai(va);b.textContent=n?'C’è posta nell’altro gruppo: vai':'Torna all’altro gruppo';$('#apriDiario').textContent=n?`Rete (${n})`:'Rete'}posta();
(async()=>{if(altra){$('#ingresso').hidden=true;$('#sceltaRete').hidden=false;$('#restaQui').onclick=()=>location.replace(location.pathname);$('#passaLa').onclick=()=>vai(altra);return}if(!rete){$('#ingresso').hidden=true;$('#noRete').hidden=false;return}
  // Funziona la finestra che si sta guardando: tornando davanti riprende il posto da sola. Una scheda nascosta non lo prende mai.
  if(document.hidden)await new Promise(r=>document.addEventListener('visibilitychange',function f(){if(!document.hidden){document.removeEventListener('visibilitychange',f);r()}}));
  const riprendi=()=>{if(fermo&&!document.hidden)location.reload()};document.addEventListener('visibilitychange',riprendi);addEventListener('focus',riprendi);addEventListener('pageshow',e=>{if(e.persisted)riprendi()});
  if(navigator.locks)await new Promise(ok=>{navigator.locks.request('oicq15',{steal:true},()=>{ok();return new Promise(()=>{})}).catch(()=>{fermo=true;$('#dentro').hidden=true;$('#ingresso').hidden=true;$('#doppia').hidden=false;tor_?.then(c=>c.close()).catch(()=>{});for(const c of canali){c.pronto=false;c.sveglia?.()}})});
  io=mem('io');gente=mem(K('gente'))||{};msg=leggiMsg();Object.assign(bozze,mem(K('bozze'))||{});
  await ripulisci();if(io)parti()})();
