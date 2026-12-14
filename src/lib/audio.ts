/**
 * Synthesised sound: no audio files to download.
 * An ambient "ship hum" drone plus tiny UI blips and a warp whoosh.
 * Nothing is created until the visitor chooses "Enter with sound".
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let droneGain: GainNode | null = null
let enabled = false

function ensure() {
  if (ctx) return ctx
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  buildDrone(ctx, master)
  return ctx
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) {
    // brown-ish noise: softer than white
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    d[i] = last * 3.5
  }
  return buf
}

function buildDrone(c: AudioContext, out: GainNode) {
  droneGain = c.createGain()
  droneGain.gain.value = 0.55
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420
  lp.Q.value = 0.7
  lp.connect(droneGain)
  droneGain.connect(out)

  // two detuned low oscillators
  ;[55, 82.4, 110.3].forEach((f, i) => {
    const o = c.createOscillator()
    o.type = i === 2 ? 'triangle' : 'sine'
    o.frequency.value = f
    o.detune.value = (i - 1) * 6
    const g = c.createGain()
    g.gain.value = i === 2 ? 0.08 : 0.22
    o.connect(g).connect(lp)
    o.start()
  })

  // slow breathing filter sweep on a noise bed
  const n = c.createBufferSource()
  n.buffer = noiseBuffer(c, 4)
  n.loop = true
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 300
  bp.Q.value = 0.9
  const ng = c.createGain()
  ng.gain.value = 0.35
  n.connect(bp).connect(ng).connect(lp)
  n.start()

  const lfo = c.createOscillator()
  lfo.frequency.value = 0.05
  const lfoGain = c.createGain()
  lfoGain.gain.value = 180
  lfo.connect(lfoGain).connect(bp.frequency)
  lfo.start()
}

export function setSound(on: boolean) {
  enabled = on
  if (on) {
    const c = ensure()
    if (!c || !master) return
    if (c.state === 'suspended') c.resume()
    master.gain.cancelScheduledValues(c.currentTime)
    master.gain.setTargetAtTime(0.09, c.currentTime, 0.8)
  } else if (ctx && master) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
  }
}

function blip(freq: number, dur = 0.08, vol = 0.25, type: OscillatorType = 'sine') {
  if (!enabled || !ctx || !master) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ctx.currentTime)
  o.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + dur)
  g.gain.setValueAtTime(0, ctx.currentTime)
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
  o.connect(g).connect(master)
  o.start()
  o.stop(ctx.currentTime + dur + 0.02)
}

export const sfx = {
  hover: () => blip(1250, 0.05, 0.12),
  click: () => blip(620, 0.12, 0.3, 'triangle'),
  open: () => {
    blip(440, 0.1, 0.25, 'triangle')
    setTimeout(() => blip(660, 0.12, 0.22, 'triangle'), 70)
  },
  warp: () => {
    if (!enabled || !ctx || !master) return
    const c = ctx
    const src = c.createBufferSource()
    src.buffer = noiseBuffer(c, 2)
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 2
    f.frequency.setValueAtTime(200, c.currentTime)
    f.frequency.exponentialRampToValueAtTime(3200, c.currentTime + 0.75)
    f.frequency.exponentialRampToValueAtTime(140, c.currentTime + 1.6)
    const g = c.createGain()
    g.gain.setValueAtTime(0, c.currentTime)
    g.gain.linearRampToValueAtTime(0.9, c.currentTime + 0.7)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.6)
    src.connect(f).connect(g).connect(master)
    src.start()
    src.stop(c.currentTime + 1.7)
  },
}
