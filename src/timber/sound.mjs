// Wood sounds made on the spot: short ringing taps with a little noise, and a hiss while a block slides.
const KEY='seori:mini:sound'
export function sounds(){
  let audio,noise,slide,recent=0
  const self={on:true}
  try { self.on=localStorage.getItem(KEY)!=='off' } catch {}
  function ready(){
    if(!self.on) return false
    try {
      audio??=new AudioContext()
      if(audio.state==='suspended') audio.resume().catch(()=>{})
      if(!noise){
        noise=audio.createBuffer(1,audio.sampleRate*.5,audio.sampleRate)
        const data=noise.getChannelData(0)
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
      }
      return true
    } catch { return false /* Sound is optional when audio devices or autoplay are blocked. */ }
  }
  function tap(pitch,loud,length=.07){
    if(!ready()) return
    const now=audio.currentTime
    for(const [ratio,part] of [[1,.7],[2.71,.3]]){
      const wave=audio.createOscillator(),gain=audio.createGain()
      wave.connect(gain).connect(audio.destination)
      wave.frequency.setValueAtTime(pitch*ratio*1.08,now)
      wave.frequency.exponentialRampToValueAtTime(pitch*ratio,now+.02)
      gain.gain.setValueAtTime(loud*part,now)
      gain.gain.exponentialRampToValueAtTime(.0001,now+length/ratio**.5)
      wave.start(now)
      wave.stop(now+length)
    }
    const click=audio.createBufferSource(),band=audio.createBiquadFilter(),gain=audio.createGain()
    click.buffer=noise
    band.type='bandpass'
    band.frequency.value=pitch*4
    click.connect(band).connect(gain).connect(audio.destination)
    gain.gain.setValueAtTime(loud*.9,now)
    gain.gain.exponentialRampToValueAtTime(.0001,now+.025)
    click.start(now,Math.random()*.3,.04)
  }
  return Object.assign(self,{
    wake:ready,
    toggle(){
      self.on=!self.on
      if(!self.on) self.slide(0)
      try { localStorage.setItem(KEY,self.on?'on':'off') } catch {}
      if(self.on) tap(520,.12)
    },
    // Loose blocks answer high, tight ones low.
    feel:grip=>tap([760,560,390][grip],.12),
    lift:()=>tap(640,.14),
    place:()=>{ tap(420,.2,.1) },
    knock(speed){
      const now=performance.now()
      if(now-recent<18) return
      recent=now
      tap(330+Math.random()*420,Math.min(.22,.03+speed*.012))
    },
    crash:()=>tap(180,.25,.16),
    cheer(){ if(ready()) [523,659,784].forEach((pitch,i)=>setTimeout(()=>tap(pitch,.12,.22),260+i*110)) },
    slide(speed){
      if(!slide){
        if(speed<.3||!ready()) return
        const source=audio.createBufferSource(),band=audio.createBiquadFilter(),gain=audio.createGain()
        source.buffer=noise
        source.loop=true
        band.type='bandpass'
        band.Q.value=.8
        gain.gain.value=0
        source.connect(band).connect(gain).connect(audio.destination)
        source.start()
        slide={band,gain}
      }
      slide.gain.gain.setTargetAtTime(Math.min(.035,speed*.007),audio.currentTime,.03)
      slide.band.frequency.setTargetAtTime(700+speed*160,audio.currentTime,.05)
    }
  })
}
