// Short, non-musical feedback. Start the audio context only from a user gesture.
let audio
export function pop(from,to,seconds=.09) {
  try {
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const t=audio.currentTime
    const voice=audio.createOscillator(),volume=audio.createGain()
    voice.frequency.setValueAtTime(from,t)
    voice.frequency.exponentialRampToValueAtTime(to,t+seconds)
    volume.gain.setValueAtTime(0,t)
    volume.gain.linearRampToValueAtTime(.09,t+.006)
    volume.gain.exponentialRampToValueAtTime(.0001,t+seconds)
    voice.connect(volume).connect(audio.destination)
    voice.start(t)
    voice.stop(t+seconds)
  } catch { /* The animation and label remain available if audio is blocked. */ }
}
