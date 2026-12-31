const levels = {radio:.25,latch:.45,burst:.32,scope:.36,flame:.34,blast:.45,gate:.54,hull:.36,alarm:.55}
export function sounds(settings){
  let context,master
  const buffers=new Map(),last=new Map()
  function setVolume(){
    if(master)master.gain.setTargetAtTime(settings.sound?settings.volume/100:0,context.currentTime,.01)
  }
  function enable(){
    if(!settings.sound || !window.AudioContext)return
    if(!context){
      try{context=new AudioContext()}catch{return}
      master=context.createGain()
      master.gain.value=settings.volume/100
      const limiter=context.createDynamicsCompressor()
      master.connect(limiter).connect(context.destination)
      for(const name of Object.keys(levels)){
        fetch(new URL('../../assets/bunker-shift/sfx/'+name+'.wav',import.meta.url))
          .then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data))
          .then(b=>buffers.set(name,b)).catch(()=>{})
      }
    }
    if(context.state==='suspended')context.resume().catch(()=>{})
  }
  function play(name,pan=0,delay=0){
    if(!settings.sound||!buffers.has(name)||context.state!=='running'||document.hidden)return
    const now=context.currentTime+delay
    if(now-(last.get(name)??-1)<.08)return
    last.set(name,now)
    const src=context.createBufferSource(),gain=context.createGain()
    src.buffer=buffers.get(name)
    gain.gain.value=levels[name]
    src.connect(gain)
    if(context.createStereoPanner){
      const stereo=context.createStereoPanner()
      stereo.pan.value=Math.max(-1,Math.min(1,pan))
      gain.connect(stereo).connect(master)
    }else gain.connect(master)
    src.start(now)
  }
  function cue(type,x,kind){
    const pos=(x-640)/1000
    if(type==='shot')play(['burst','flame','scope'][kind],pos)
    else if(type==='wreck'){play('blast',pos);play('alarm');play('alarm',0,.27)}
    else if(type==='enter')play('latch',pos)
    else if(type==='hit')play('hull',pos)
    else if(type==='order'||type==='focus')play('radio',pos)
    else if(type==='burst'&&kind>1)play('blast',pos)
  }
  return {enable,setVolume,play,cue}
}
