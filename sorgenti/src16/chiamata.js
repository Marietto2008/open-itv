// Chiamata vera su due flussi Tor gia' riconosciuti: voce e video separati, cosi' un'immagine grande non ferma la voce.
// Voce: Opus 16 kbit/s a ritmo costante, 25 pacchetti al secondo, come nella misura. Video: piccolo, si adatta alla linea.
// Sopra Tor c'e' una seconda cifratura (AES-GCM) con chiavi nate dal segreto della chiamata: una per verso e per flusso.
const ora=()=>performance.now(),dorme=ms=>new Promise(r=>setTimeout(r,ms)),testo=new TextEncoder();
const VOCE=1,IMMAGINE=2,CONFERMA=3,CHIEDI=4,ANDATA=5,RITORNO=6,FINE=7,SPENTA=8,INIZIO=9;
export const CODEC=['vp09.00.10.08','vp8'];
const VOCE_CFG={codec:'opus',sampleRate:48000,numberOfChannels:1,bitrate:16000,bitrateMode:'constant',opus:{frameDuration:40000,application:'voip'}};
export async function puoChiamare(){try{if(!globalThis.AudioEncoder||!globalThis.VideoEncoder||!globalThis.AudioWorkletNode||!navigator.mediaDevices?.getUserMedia)return false;return!!(await AudioEncoder.isConfigSupported(VOCE_CFG)).supported}catch{return false}}
const chiave=async(segreto,verso,posto)=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',testo.encode(`itv chiamata ${segreto} ${verso} ${posto}`)),'AES-GCM',false,['encrypt','decrypt']);
const iv=n=>{const b=new Uint8Array(12);new DataView(b.buffer).setBigUint64(4,BigInt(n));return b};
const MAX=300000;
// Una corsia: record [lunghezza 4][cifrato di: tipo 1, numero 4, dati]. Tutto cio' che aspetta parte insieme.
function corsia(f,su,giu,riceve,rotta){let n=0,m=0,scrive=false,chiusa=false;const coda=[];
  const pompa=async()=>{if(scrive||chiusa)return;scrive=true;try{while(coda.length&&!chiusa){const l=coda.splice(0),pezzi=[];let tot=0;for(const x of l){const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv(n++)},su,x)),h=new Uint8Array(4+c.length);new DataView(h.buffer).setUint32(0,c.length);h.set(c,4);pezzi.push(h);tot+=h.length}
      const b=new Uint8Array(tot);let i=0;for(const p of pezzi){b.set(p,i);i+=p.length}await f.sendBytes(b)}}catch(e){if(!chiusa)rotta(e)}finally{scrive=false}};
  (async()=>{let buf=new Uint8Array();try{for(;;){const x=await f.receive();if(chiusa)return;if(!x)throw Error('linea chiusa');const y=new Uint8Array(buf.length+x.length);y.set(buf);y.set(x,buf.length);let i=0;while(i+4<=y.length){const k=new DataView(y.buffer,i).getUint32(0);if(k>MAX||k<21)throw Error('dati non validi');if(i+4+k>y.length)break;
        const p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:iv(m++)},giu,y.subarray(i+4,i+4+k)));if(chiusa)return;riceve(p[0],new DataView(p.buffer).getUint32(1),p.subarray(5));i+=4+k}buf=y.slice(i)}}catch(e){if(!chiusa)rotta(e)}})();
  return{coda,get occupata(){return scrive||coda.length>0},manda(tipo,id=0,dati=null){if(chiusa)return;const x=new Uint8Array(5+(dati?.length||0));x[0]=tipo;new DataView(x.buffer).setUint32(1,id);if(dati)x.set(dati,5);coda.push(x);return pompa()},chiudi(){chiusa=true}}}
const LAVORO=`registerProcessor('itv-mic',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1920);this.n=0}process(i){const x=i[0][0];for(let k=0;k<128;k++){this.b[this.n++]=x?x[k]:0;if(this.n===1920){this.port.postMessage(this.b.slice());this.n=0}}return true}})`;
export async function chiamata({voce,video,segreto,ruolo,ctx,mic,tela,nota,stato,finita}){
  const io=ruolo==='chiama'?'c':'r',lui=io==='c'?'r':'c';let chiusa=false,ultima=ora(),partita=0;const pulizie=[],nm={rit:null,buf:0,buchi:0,saltati:0,imm:0,immR:0,byteV:0,kbit:80,persi:0};
  const chiudi=(perche,mia)=>{if(chiusa)return;chiusa=true;for(const f of pulizie.splice(0))try{f()}catch{};nota(`chiamata: ${perche} dopo ${Math.round((ora()-partita)/1000)} s`);finita(perche,mia)};
  const K=await Promise.all([[io,0],[lui,0],[io,1],[lui,1]].map(([v,p])=>chiave(segreto,v,p)));
  // ---- ascolto: i pacchetti arrivano a grappoli, un cuscinetto li rimette in fila e cresce solo se serve
  let prossimo=0,cuscino=.18,ritmo=0;const uscita=ctx.createGain();uscita.connect(ctx.destination);pulizie.push(()=>uscita.disconnect());
  const suona=d=>{const n=d.numberOfFrames,hz=d.sampleRate,b=ctx.createBuffer(1,n,hz),x=new Float32Array(n);d.copyTo(x,{planeIndex:0,format:'f32-planar'});d.close();if(chiusa)return;const t=ctx.currentTime;
    if(prossimo<t+.01){if(prossimo&&t-ritmo>.5){nm.buchi++;ritmo=t;cuscino=Math.min(.9,cuscino+.06)}prossimo=t+cuscino}
    else if(prossimo-t>cuscino+.2){let e=0;for(let i=0;i<n;i+=8)e+=x[i]*x[i];if(e/(n/8)<1e-4||prossimo-t>cuscino+.45){nm.persi++;return}} // in ritardo: si recupera saltando i silenzi
    else if(t-ritmo>20&&cuscino>.12){cuscino-=.01;ritmo=t-15}
    b.copyToChannel(x,0);const s=ctx.createBufferSource();s.buffer=b;s.connect(uscita);s.start(prossimo);prossimo+=n/hz;nm.buf=prossimo-t};
  let sente;const nuovoSente=()=>{sente=new AudioDecoder({output:suona,error:e=>{nota('chiamata, audio: '+e.message);if(!chiusa)nuovoSente()}});sente.configure({codec:'opus',sampleRate:48000,numberOfChannels:1})};nuovoSente();pulizie.push(()=>sente.state!=='closed'&&sente.close());
  // ---- immagini in arrivo
  const g=tela.getContext('2d');let vede=null,codecV=-1,chiesta=0,serveChiave=true;const richiedi=()=>{serveChiave=true;if(ora()-chiesta>1500){chiesta=ora();corsie[1].manda(CHIEDI)}};
  const nuovoVede=c=>{codecV=c;if(vede&&vede.state!=='closed')vede.close();vede=new VideoDecoder({output(f){if(!chiusa){if(tela.width!==f.displayWidth||tela.height!==f.displayHeight){tela.width=f.displayWidth;tela.height=f.displayHeight}g.drawImage(f,0,0,tela.width,tela.height);nm.immR++;if(!tela.dataset.viva){tela.dataset.viva='1';stato({video:true})}}f.close()},error(e){nota('chiamata, video: '+e.message);if(!chiusa){codecV=-1;richiedi()}}});vede.configure({codec:CODEC[c],optimizeForLatency:true})};
  pulizie.push(()=>{if(vede&&vede.state!=='closed')vede.close();delete tela.dataset.viva});
  const rotta=e=>chiudi('la linea è caduta ('+String(e?.message||e).slice(0,60)+')');
  const inviate=new Map();let riti=[];
  const arrivaVoce=(t,id,d)=>{ultima=ora();if(t===VOCE){if(d.length&&d.length<1500&&sente.state==='configured')sente.decode(new EncodedAudioChunk({type:'key',timestamp:id*40000,data:d}))}
    else if(t===ANDATA)corsie[0].manda(RITORNO,id);else if(t===RITORNO){const r=ora()-partita-id;if(r>=0&&r<60000)nm.rit=nm.rit===null?r:nm.rit*.7+r*.3}else if(t===FINE)chiudi('finita dall’altra parte');else if(t===SPENTA){delete tela.dataset.viva;stato({video:false})}};
  const arrivaVideo=(t,id,d)=>{if(t===IMMAGINE&&d.length>2){corsie[1].manda(CONFERMA,id);const c=d[0]>>1,k=d[0]&1;if(!CODEC[c])return;if(c!==codecV){if(!k)return richiedi();nuovoVede(c);serveChiave=true}if(serveChiave&&!k)return richiedi();if(vede.state!=='configured')return;serveChiave=false;nm.byteV+=d.length;vede.decode(new EncodedVideoChunk({type:k?'key':'delta',timestamp:id*1000,data:d.subarray(1)}))}
    else if(t===CONFERMA){const q=inviate.get(id);if(q!==undefined){riti.push(ora()-q);for(const k of inviate.keys()){inviate.delete(k);if(k===id)break}}}else if(t===CHIEDI)vuoleChiave=true};
  let vuoleChiave=true;const corsie=[];corsie[0]=corsia(voce,K[0],K[1],arrivaVoce,rotta);corsie[1]=corsia(video,K[2],K[3],arrivaVideo,rotta);pulizie.push(()=>corsie.forEach(c=>c.chiudi()));
  // ---- microfono
  partita=ora();let nv=0,muto=false;const codA=new AudioEncoder({output(c){if(chiusa)return;const x=new Uint8Array(c.byteLength);c.copyTo(x);const q=corsie[0].coda;if(q.length>12){const i=q.findIndex(z=>z[0]===VOCE);if(i>=0){q.splice(i,1);nm.saltati++}}corsie[0].manda(VOCE,nv++,x)},error:e=>chiudi('il microfono si è fermato ('+e.message+')')});codA.configure(VOCE_CFG);pulizie.push(()=>codA.state!=='closed'&&codA.close());
  const u=URL.createObjectURL(new Blob([LAVORO],{type:'text/javascript'}));try{await ctx.audioWorklet.addModule(u)}finally{URL.revokeObjectURL(u)}if(chiusa)return null;
  const sorg=ctx.createMediaStreamSource(mic),nodo=new AudioWorkletNode(ctx,'itv-mic',{numberOfOutputs:0,channelCount:1,channelCountMode:'explicit'});let na=0;nodo.port.onmessage=({data})=>{if(chiusa||codA.state!=='configured')return;if(muto)data.fill(0);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:1920,numberOfChannels:1,timestamp:na++*40000,data});codA.encode(a);a.close()};sorg.connect(nodo);pulizie.push(()=>{sorg.disconnect();nodo.port.onmessage=null;nodo.disconnect()});
  // ---- fotocamera: si disegna su una tela, cosi' l'immagine e' gia' dritta comunque sia girato il telefono
  let occhio=null,codV=null,cv=0,largo=0,alto=0,ni=0,salti=0,provate=0;const pic=document.createElement('canvas'),pg=pic.getContext('2d');
  const confV=()=>({codec:CODEC[cv],width:largo,height:alto,bitrate:Math.round(nm.kbit)*1000,framerate:8,latencyMode:'realtime'});
  const nuovoCod=async()=>{for(cv=0;cv<CODEC.length;cv++)if((await VideoEncoder.isConfigSupported(confV()).catch(()=>({}))).supported)break;if(cv===CODEC.length)throw Error('questo browser non comprime il video');if(codV&&codV.state!=='closed')codV.close();const mio=cv;codV=new VideoEncoder({output(c){if(chiusa||!occhio)return;const x=new Uint8Array(1+c.byteLength);x[0]=mio<<1|(c.type==='key'?1:0);c.copyTo(x.subarray(1));const id=Math.round(c.timestamp/1000);inviate.set(id,ora());nm.imm++;corsie[1].manda(IMMAGINE,id,x)},error(e){nota('chiamata, fotocamera: '+e.message);codV=null}});codV.configure(confV());vuoleChiave=true};
  let prepara=false;const scatta=async()=>{const v=occhio;if(chiusa||!v||prepara||!v.videoWidth||document.hidden)return;provate++;const vecchia=inviate.size?ora()-inviate.values().next().value:0;if(corsie[1].occupata||inviate.size>12||vecchia>1500&&inviate.size>1){salti++;return}
    const s=320/Math.max(v.videoWidth,v.videoHeight),w=Math.round(v.videoWidth*s/16)*16,h=Math.round(v.videoHeight*s/16)*16;if(w!==largo||h!==alto||!codV){prepara=true;largo=pic.width=w;alto=pic.height=h;try{await nuovoCod()}catch(e){nota('chiamata: '+e.message);occhio=null;stato({senzaVideo:e.message})}finally{prepara=false}if(!codV||!occhio)return}
    if(codV.encodeQueueSize>1){salti++;return}pg.drawImage(v,0,0,w,h);const f=new VideoFrame(pic,{timestamp:Math.max(++ni,Math.round(ora()-partita))*1000});ni=f.timestamp/1000;codV.encode(f,{keyFrame:vuoleChiave});vuoleChiave=false;f.close()};
  const t1=setInterval(()=>scatta().catch(e=>nota('chiamata: '+e.message)),125);
  // Ogni 4 secondi il video si adegua: se le conferme tardano o si salta molto scende, se la linea e' libera risale.
  const t2=setInterval(()=>{if(!occhio||!provate)return;riti.sort((a,b)=>a-b);const m=riti[riti.length>>1]??9999,s=salti/provate,p=nm.kbit;if(m>1100||s>.4)nm.kbit=Math.max(30,nm.kbit*.7);else if(m<800&&s<.15)nm.kbit=Math.min(140,nm.kbit*1.15);riti=[];salti=provate=0;if(Math.abs(p-nm.kbit)>1&&codV?.state==='configured')codV.configure(confV())},4000);
  let av=0;const t3=setInterval(()=>{corsie[0].manda(ANDATA,Math.round(ora()-partita));const z=ora()-ultima;if(z>15000)return chiudi('la linea è caduta (silenzio da 15 secondi)');const ritardo=nm.rit===null?null:nm.rit/2+nm.buf*1000+60;stato({ritardo,debole:z>2500,secondi:Math.round((ora()-partita)/1000)});
    if(++av%15===0)nota(riga())},1000);pulizie.push(()=>{clearInterval(t1);clearInterval(t2);clearInterval(t3)});pulizie.push(()=>codV&&codV.state!=='closed'&&codV.close());
  const riga=()=>`chiamata ${Math.round((ora()-partita)/1000)} s · andata e ritorno ${nm.rit===null?'?':Math.round(nm.rit)} ms · cuscinetto ${Math.round(nm.buf*1000)} ms · buchi ${nm.buchi} · voce non spedita ${nm.saltati} · immagini mandate ${nm.imm}, viste ${nm.immR} · video a ${Math.round(nm.kbit)} kbit/s`;
  return{numeri:nm,riga,muto(x){muto=x},occhio(v){const c=!!occhio;occhio=v;if(v){largo=0;inviate.clear()}else if(c){inviate.clear();corsie[0].manda(SPENTA)}},async fine(){if(chiusa)return;corsie[0].manda(FINE);const t=ora();while(corsie[0].occupata&&ora()-t<1200)await dorme(30);await dorme(150);chiudi('finita',true)}}}
