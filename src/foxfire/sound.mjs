// Every sound is made here from tones and noise. The switch is shared with the other mini games.
const KEY='seori:mini:sound'
let on=true,audio,out,hiss,roll
try{ on=localStorage.getItem(KEY)!=='off' }catch{}
export const sounding=()=>on
export function toggle(){
  on=!on
  try{ localStorage.setItem(KEY,on?'on':'off') }catch{ /* The choice still holds on this page. */ }
  if(!on) quiet()
  return on
}
function ready(){
  if(!on) return
  try{
    if(!audio){
      audio=new AudioContext()
      out=audio.createGain()
      out.gain.value=1.5
      // Many sounds at once stay under the ceiling.
      const hold=audio.createDynamicsCompressor()
      hold.threshold.value=-10
      hold.ratio.value=12
      hold.connect(audio.destination)
      // A short echo puts the sounds under stone.
      const echo=audio.createDelay(1),back=audio.createGain(),dull=audio.createBiquadFilter()
      echo.delayTime.value=.17
      back.gain.value=.26
      dull.type='lowpass'
      dull.frequency.value=1500
      out.connect(hold)
      out.connect(echo).connect(dull).connect(back).connect(echo)
      back.connect(hold)
      hiss=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
      hiss.getChannelData(0).forEach((_,i,a)=>{ a[i]=Math.random()*2-1 })
    }
    if(audio.state==='suspended') audio.resume().catch(()=>{})
    return audio
  }catch{ /* Sound is optional when audio devices or autoplay are blocked. */ }
}
function fade(node,at,long,loud){
  const g=audio.createGain()
  g.gain.setValueAtTime(.0001,at)
  g.gain.exponentialRampToValueAtTime(loud,at+Math.min(.012,long/4))
  g.gain.exponentialRampToValueAtTime(.0001,at+long)
  node.connect(g).connect(out)
}
function tone(from,to,long,loud,{wait=0,type='sine'}={}){
  const o=audio.createOscillator(),at=audio.currentTime+wait
  o.type=type
  o.frequency.setValueAtTime(from,at)
  o.frequency.exponentialRampToValueAtTime(to,at+long)
  fade(o,at,long,loud)
  o.start(at)
  o.stop(at+long+.02)
}
function noise(pitch,long,loud,{wait=0,type='bandpass',q=1,to=pitch}={}){
  const n=audio.createBufferSource(),f=audio.createBiquadFilter(),at=audio.currentTime+wait
  n.buffer=hiss
  n.loop=true
  f.type=type
  f.Q.value=q
  f.frequency.setValueAtTime(pitch,at)
  f.frequency.exponentialRampToValueAtTime(to,at+long)
  n.connect(f)
  fade(f,at,long,loud)
  n.start(at,Math.random()*.8)
  n.stop(at+long+.02)
}
const all={
  step(){ noise(210+Math.random()*80,.09,.34,{type:'lowpass'}); tone(95,60,.07,.16) },
  turn(){ noise(700,.12,.2,{to:350}) },
  coin(){ tone(1320,1320,.07,.12,{type:'triangle'}); tone(1760,1760,.16,.12,{wait:.06,type:'triangle'}) },
  gem(){ [880,1109,1319,1760].forEach((f,i)=>tone(f,f,.28,.1,{wait:i*.055,type:'triangle'})) },
  key(){ [659,880,1319].forEach((f,i)=>tone(f,f,.4,.13,{wait:i*.1,type:'triangle'})) },
  chest(){ noise(260,.35,.16,{q:5,to:520}); [523,659,784,1047].forEach((f,i)=>tone(f,f,.35,.1,{wait:.22+i*.08,type:'triangle'})) },
  heart(){ tone(440,880,.3,.14,{wait:.55}); tone(660,1320,.35,.1,{wait:.68}) },
  wall(){ noise(220,.09,.3,{type:'lowpass',to:110}) },
  locked(){ tone(150,110,.12,.22,{type:'square'}); tone(140,100,.14,.2,{wait:.14,type:'square'}) },
  gate(){ noise(120,1.15,.42,{type:'lowpass',to:190}); tone(52,64,1.1,.3); [523,784,1047].forEach((f,i)=>tone(f,f,.7,.07,{wait:.7+i*.12})) },
  leave(){ tone(300,120,1.2,.14); noise(500,1.2,.14,{to:180}) },
  hurt(){ tone(330,90,.34,.6,{type:'sawtooth'}); noise(900,.18,.6,{to:200}) },
  fell(){ tone(420,70,.55,.4) },
  lost(){ [392,330,262,196].forEach((f,i)=>tone(f,f*.98,.5,.14,{wait:.25+i*.2,type:'triangle'})) },
  won(){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.7,.12,{wait:i*.13,type:'triangle'})) },
  spikes_warn(n){ for(let i=0;i<3;i++) noise(2300,.06,.75*n,{wait:i*.17,q:3}) },
  spikes_on(n){ noise(3200,.18,.9*n,{q:2,to:5200}); tone(210,160,.1,.3*n,{type:'square'}) },
  darts_warn(n){ tone(180,320,.75,.34*n,{type:'sawtooth'}) },
  darts_on(n){ for(let i=0;i<4;i++) noise(2600,.14,.34*n,{wait:i*.27,q:1.5,to:900}) },
  crumble_shake(n){ for(let i=0;i<7;i++) noise(320+Math.random()*300,.1,.8*n,{wait:i*.13,q:1.5}) },
  crumble_gone(n){ noise(170,.6,.8*n,{type:'lowpass',to:70}); tone(90,40,.5,.4*n) },
  boulder_warn(n){ tone(70,85,.45,.5*n); noise(150,.45,.5*n,{type:'lowpass'}) }
}
// Opening the audio device can take a moment, so it happens on the press that starts a run.
export const wake=()=>{ ready() }
export function play(name,near=1){ if(all[name]&&near>.03&&ready()) all[name](near) }
// The boulder is heard before it is seen: louder as it comes closer.
export function rumble(loud){
  if(!on||!audio||(!roll&&loud<.02)) return
  if(!roll){
    const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain()
    n.buffer=hiss
    n.loop=true
    n.playbackRate.value=.35
    f.type='lowpass'
    f.frequency.value=170
    g.gain.value=0
    n.connect(f).connect(g).connect(out)
    n.start()
    roll={n,g}
  }
  roll.g.gain.setTargetAtTime(loud*.6,audio.currentTime,.08)
}
export function quiet(){ if(roll){ roll.n.stop(); roll=null } }
