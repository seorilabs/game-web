// Procedural Web Audio sound effects for Cannon Crest. Zero external files, lazy unlock.
export function createSound(initialEnabled = true) {
  let enabled = initialEnabled
  let ctx = null

  function ensure() {
    if (!enabled) return null
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!AC) return null
      try { ctx = new AC() } catch { return null }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }

  function tone(freq0, freq1, dur, type = 'sine', vol = 0.14, delay = 0) {
    const c = ensure()
    if (!c) return
    const now = c.currentTime + delay
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(Math.max(30, freq0), now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq1), now + dur)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(vol, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  function noise(dur, filterFreq = 800, vol = 0.18, delay = 0) {
    const c = ensure()
    if (!c) return
    const now = c.currentTime + delay
    const len = Math.max(1, Math.floor(c.sampleRate * dur))
    const buf = c.createBuffer(1, len, c.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4)
    const src = c.createBufferSource()
    src.buffer = buf
    const flt = c.createBiquadFilter()
    flt.type = 'lowpass'
    flt.frequency.setValueAtTime(filterFreq, now)
    const gain = c.createGain()
    gain.gain.setValueAtTime(vol, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    src.connect(flt).connect(gain).connect(c.destination)
    src.start(now)
    src.stop(now + dur + 0.02)
  }

  return {
    get enabled() { return enabled },
    setEnabled(v) { enabled = Boolean(v) },
    unlock() { ensure() },
    click() { tone(520, 680, 0.045, 'triangle', 0.08) },
    tick(ratio = 0.5) { tone(260 + ratio * 420, 290 + ratio * 440, 0.03, 'sine', 0.05) },
    move() { tone(120, 95, 0.045, 'sawtooth', 0.04) },
    fire(kind = 'standard') {
      if (kind === 'pulse' || kind === 'pierce') {
        tone(880, 210, 0.16, 'sawtooth', 0.12)
        tone(1280, 420, 0.12, 'sine', 0.09)
      } else if (kind === 'rocket' || kind === 'cluster3') {
        noise(0.22, 1600, 0.16)
        tone(220, 520, 0.18, 'triangle', 0.1)
      } else if (kind === 'teleport') {
        tone(380, 1020, 0.24, 'sine', 0.12)
        tone(560, 1480, 0.24, 'triangle', 0.08, 0.04)
      } else if (kind === 'heavy' || kind === 'quake') {
        tone(150, 38, 0.28, 'triangle', 0.22)
        noise(0.26, 520, 0.22)
      } else {
        tone(190, 55, 0.2, 'triangle', 0.18)
        noise(0.18, 900, 0.18)
      }
    },
    explode(radius = 46) {
      const heavy = radius >= 56
      tone(heavy ? 120 : 155, 34, heavy ? 0.42 : 0.28, 'sawtooth', heavy ? 0.22 : 0.16)
      noise(heavy ? 0.48 : 0.3, heavy ? 580 : 920, heavy ? 0.25 : 0.19)
    },
    bounce() { tone(310, 620, 0.09, 'triangle', 0.11) },
    split() { tone(640, 960, 0.08, 'sine', 0.09); tone(820, 1180, 0.08, 'sine', 0.08, 0.03) },
    skydrop() { tone(760, 180, 0.24, 'sawtooth', 0.11) },
    repair() { tone(440, 660, 0.14, 'sine', 0.12); tone(660, 880, 0.18, 'sine', 0.12, 0.1) },
    teleport() { tone(520, 1240, 0.22, 'sine', 0.12); tone(780, 1560, 0.18, 'triangle', 0.09, 0.06) },
    highAngle() { tone(523, 523, 0.09, 'triangle', 0.11); tone(659, 659, 0.09, 'triangle', 0.11, 0.07); tone(784, 784, 0.16, 'triangle', 0.12, 0.14) },
    bungee() { tone(720, 140, 0.55, 'sine', 0.16); noise(0.32, 650, 0.18, 0.42) },
    victory() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.13, i * 0.1))
    },
    defeat() {
      [392, 349, 311, 261].forEach((f, i) => tone(f, f * 0.96, 0.24, 'sawtooth', 0.1, i * 0.13))
    },
  }
}
