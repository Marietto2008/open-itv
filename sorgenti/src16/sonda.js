// Sonda di Astra (rapporto 015), invariata: dati casuali grandi come voce e video, nessun contenuto.
// Dimensioni reali H.264 misurate su scena sintetica. Nessun dato audio o video.
const sizes=[14660, 4872, 1272, 667, 473, 408, 7071, 807, 681, 626, 567, 545, 7076, 601, 633, 575, 568, 536, 7115, 708, 484, 353, 524, 516, 5964, 830, 706, 603, 376, 273, 5917, 970, 676, 769, 687, 710, 6008, 886, 953, 598, 580, 538, 5964, 933, 842, 717, 752, 664, 5979, 757, 751, 983, 680, 257, 5983, 958, 867, 949, 744, 631, 5958, 769, 948, 810, 559, 542, 5939, 974, 872, 305, 758, 587]
const now=()=>performance.now()
const delay=ms=>new Promise(r=>setTimeout(r,ms))
const pct=(xs,f)=>xs.length?+xs.slice().sort((a,b)=>a-b)[Math.ceil(xs.length*f)-1].toFixed(1):null
const cap=(p,ms)=>new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('timeout')),ms)
 Promise.resolve(p).then(resolve,reject).finally(()=>clearTimeout(timer))
})
// Frame di prova. uint32 big endian: lunghezza payload, tipo, sequenza, riservato.
function record(type,id,size=0){
 const a=new Uint8Array(16+size),d=new DataView(a.buffer)
 d.setUint32(0,size);d.setUint32(4,type);d.setUint32(8,id)
 if(size)crypto.getRandomValues(a.subarray(16))
 return a
}
async function read(s,cb){
 let buf=new Uint8Array()
 for(;;){
  const chunk=await s.receive()
  if(chunk==null){if(buf.length)throw Error('record troncato');return}
  const x=new Uint8Array(buf.length+chunk.length);x.set(buf);x.set(chunk,buf.length)
  let i=0
  while(i+16<=x.length){
   const d=new DataView(x.buffer,i),n=d.getUint32(0)
   if(n>32768)throw Error('lunghezza')
   if(i+16+n>x.length)break
   cb(d.getUint32(4),d.getUint32(8),n)
   i+=16+n
  }
  buf=x.slice(i)
 }
}
// Due stream duplex già associati alla prova. Lo stream v può essere omesso
// per la sola voce. Su ogni lato chiamare con lo stesso sec e lo stesso numero di stream.
export async function sonda(a,v=null,sec=60){
 if(!Number.isInteger(sec)||sec<2||sec>120||!a||a===v)throw Error('parametri')
 const N=[sec*25,v?sec*6:0],lanes=v?[a,v]:[a]
 const stats=lanes.map(()=>({sent:new Map(),rtt:[],rx:new Set(),gaps:[],last:null,skip:0,bytes:0,writing:false,acks:[],ready:false}))
 let issue=null,done=false,hidden=document.hidden
 const check=()=>{hidden||=document.hidden}
 document.addEventListener('visibilitychange',check)
 const fail=e=>{if(!done)issue=String(e)}
 const send=(i,msg)=>{
  const t=stats[i]
  t.writing=true
  Promise.resolve().then(()=>lanes[i].sendBytes(msg)).then(()=>{
   t.writing=false
   if(!done&&t.acks.length)send(i,t.acks.shift())
  }).catch(fail)
 }
 function got(i,k,id,n){
  if(done||issue)return
  const t=stats[i],at=now()
  if(k===1&&id===i&&n===0){t.ready=true;return}
  if(k===4&&t.ready&&id===N[i]&&!n){t.finished=true;return}
  if(!t.ready||id>=N[i])throw Error('ordine o durata diversa')
  if(k===2&&n===(i?sizes[id%sizes.length]:80)){
   if(t.rx.has(id))throw Error('record ripetuto')
   t.rx.add(id);t.bytes+=n
   if(t.last!==null)t.gaps.push(at-t.last)
   t.last=at
   const ack=record(3,id)
   if(t.writing){if(t.acks.length>=64)throw Error('coda eco piena');t.acks.push(ack)}
   else send(i,ack)
  }else if(k===3&&n===0&&t.sent.has(id)){
   t.rtt.push(at-t.sent.get(id));t.sent.delete(id)
  }else throw Error('record inatteso')
 }
 try{
  lanes.forEach((s,i)=>{
   read(s,(...args)=>got(i,...args)).then(()=>{if(!done&&(!stats[i].finished||stats[i].sent.size))fail('chiusura anticipata')},fail)
   send(i,record(1,i))
  })
  const limit=now()+15000
  while(stats.some(t=>!t.ready)){
   if(issue||now()>limit)throw Error(issue||'peer assente')
   await delay(10)
  }
  const start=now(),next=lanes.map(()=>0)
  while(now()-start<sec*1000&&!issue){
   const elapsed=now()-start
   stats.forEach((t,i)=>{
    const step=i?1000/6:40,idx=Math.min(N[i]-1,Math.floor(elapsed/step))
    if(next[i]>idx)return
    t.skip+=idx-next[i];next[i]=idx+1
    if(t.writing){t.skip++;return}
    const msg=record(2,idx,i?sizes[idx%sizes.length]:80)
    t.sent.set(idx,start+idx*step)
    send(i,msg)
   })
   await delay(5)
  }
  // Tempo per ricevere le risposte. Contare i record senza risposta come falliti.
  stats.forEach((t,i)=>{
   const stop=record(4,N[i])
   if(t.writing)t.acks.push(stop)
   else send(i,stop)
  })
  const end=now()+3000
  while(!issue&&now()<end){
   if(stats.every((t,i)=>t.finished&&!t.sent.size&&!t.writing))break
   await delay(20)
  }
  if(stats.some(t=>!t.finished||t.writing))issue??='fine mancante o scrittura bloccata'
  return {sec,hidden,issue,lanes:stats.map((t,i)=>({
   tipo:i?'video':'voce',expected:N[i],received:t.rx.size,
   kbpsPayloadRicevuti:+(t.bytes*8/sec/1000).toFixed(2),saltati:t.skip+N[i]-next[i],
   senzaEco:t.sent.size,echo:t.rtt.length,rtt50:pct(t.rtt,.5),rtt95:pct(t.rtt,.95),
   rtt99:pct(t.rtt,.99),entroLimitePct:+(100*t.rtt.filter(x=>x<=(i?1000:500)).length/N[i]).toFixed(2),
   gap95:pct(t.gaps,.95),gapMax:pct(t.gaps,1)
  }))}
 }finally{
  done=true;document.removeEventListener('visibilitychange',check)
  await Promise.allSettled(lanes.map(s=>cap(s.close(),1500)))
 }
}
