// Every sound is made here with Web Audio. Nothing is downloaded.
export function sounds(prefs){
  let c,out,hiss
  const last={}
  function enable(){
    if(!prefs.sound||!globalThis.AudioContext)return
    if(!c){
      try{c=new AudioContext()}catch{return}
      out=c.createGain();const press=c.createDynamicsCompressor();out.connect(press).connect(c.destination)
      hiss=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
      volume()
    }
    if(c.state==='suspended')c.resume().catch(()=>{})
  }
  const volume=()=>{if(out)out.gain.setTargetAtTime(prefs.sound?prefs.volume/100*.9:0,c.currentTime,.01)}
  function shape(node,vol,time,at,attack=.004){
    const g=c.createGain();g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+time)
    node.connect(g).connect(out)
  }
  function tone(from,to,time,vol,type='sine',wait=0){
    const o=c.createOscillator(),at=c.currentTime+wait;o.type=type
    o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+time);shape(o,vol,time,at);o.start(at);o.stop(at+time+.02)
  }
  function noise(freq,to,time,vol,type='lowpass',wait=0){
    const s=c.createBufferSource(),f=c.createBiquadFilter(),at=c.currentTime+wait;s.buffer=hiss;f.type=type;f.Q.value=type==='bandpass'?1.4:.5
    f.frequency.setValueAtTime(freq,at);f.frequency.exponentialRampToValueAtTime(to,at+time);s.connect(f);shape(f,vol,time,at);s.start(at,Math.random()*.5,time+.05)
  }
  const made={
    gun:[.07,()=>{noise(2600,500,.06,.1);tone(190,80,.05,.05,'square')}],
    pulse:[.16,()=>{tone(150,420,.22,.07);tone(75,60,.25,.08)}],
    launch:[.1,()=>noise(500,2200,.26,.1,'bandpass')],
    burst:[.08,()=>{noise(900,90,.34,.22);tone(110,42,.25,.13)}],
    cryo:[.14,()=>noise(5200,7600,.14,.035,'bandpass')],
    fog:[.3,()=>noise(3000,5200,.3,.03,'bandpass')],
    rail:[.1,()=>{tone(1500,120,.28,.08,'sawtooth');noise(4000,300,.3,.13)}],
    kill:[.05,()=>{tone(430+Math.random()*160,170,.09,.045,'triangle');noise(1300,350,.08,.045)}],
    whale:[.5,()=>{tone(190,62,1.5,.2);tone(286,88,1.3,.08,'triangle',.1);noise(600,60,1,.16)}],
    order:[.03,()=>tone(620,760,.05,.05,'triangle')],
    done:[.06,()=>{tone(520,520,.07,.06,'triangle');tone(780,780,.12,.06,'triangle',.07)}],
    tech:[.05,()=>[440,554,659].forEach((n,i)=>tone(n,n,.12,.055,'triangle',i*.06))],
    sell:[.05,()=>{tone(700,420,.12,.05,'triangle')}],
    no:[.1,()=>{tone(190,150,.12,.07,'square')}],
    wave:[.3,()=>{tone(196,196,.28,.08,'sawtooth');tone(294,294,.42,.07,'sawtooth',.2)}],
    boss:[.5,()=>{tone(98,92,.9,.14,'sawtooth');tone(147,139,1,.09,'sawtooth',.25);tone(210,70,1.8,.12,'sine',.7)}],
    clear:[.3,()=>[523,659,784].forEach((n,i)=>tone(n,n,.2,.06,'triangle',i*.09))],
    leak:[.25,()=>{tone(330,220,.18,.12,'square');tone(330,220,.18,.1,'square',.2)}],
    zap:[.1,()=>{noise(6000,1200,.2,.12,'bandpass');tone(900,90,.16,.06,'sawtooth')}],
    won:[1,()=>[392,523,659,784,1047].forEach((n,i)=>tone(n,n,.4,.08,'triangle',i*.13))],
    lost:[1,()=>{[330,277,220,147].forEach((n,i)=>tone(n,n*.97,.45,.09,'triangle',i*.2));noise(700,60,1.2,.2)}]
  }
  return {enable,volume,play(name){
    if(!prefs.sound||c?.state!=='running'||document.hidden||!made[name])return
    const [gap,make]=made[name];if(c.currentTime-(last[name]??-9)<gap)return
    last[name]=c.currentTime;make()
  }}
}
