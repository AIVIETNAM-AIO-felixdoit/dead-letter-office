import { useMemo } from 'react'

/**
 * Web Audio synthesis for the modem, keystrokes and glitch bursts.
 * No audio plays until the user has interacted with the page: the
 * AudioContext is created lazily on the first pointer/key event, and every
 * call before that (or when AudioContext is unavailable) is a no-op.
 */

type AudioApi = {
  playModem: () => void
  playKeyClick: () => void
  playGlitch: () => void
}

let ctx: AudioContext | null = null
let activated = false
let listening = false

function getContext(): AudioContext | null {
  if (!activated) return null
  if (ctx) return ctx
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  } catch {
    return null
  }
  return ctx
}

function onFirstInteraction() {
  activated = true
  const c = getContext()
  if (c && c.state === 'suspended') void c.resume().catch(() => {})
  window.removeEventListener('pointerdown', onFirstInteraction, true)
  window.removeEventListener('keydown', onFirstInteraction, true)
}

function listenForInteraction() {
  if (listening || typeof window === 'undefined') return
  listening = true
  window.addEventListener('pointerdown', onFirstInteraction, true)
  window.addEventListener('keydown', onFirstInteraction, true)
}

/** Run a synthesis routine only if audio is available; swallow any error. */
function withContext(fn: (c: AudioContext) => void) {
  const c = getContext()
  if (!c) return
  try {
    if (c.state === 'suspended') void c.resume().catch(() => {})
    fn(c)
  } catch {
    /* audio is best-effort */
  }
}

function tone(
  c: AudioContext,
  type: OscillatorType,
  freqs: [number, number],
  start: number,
  dur: number,
  gain: number,
) {
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freqs[0], start)
  osc.frequency.linearRampToValueAtTime(freqs[1], start + dur)
  g.gain.setValueAtTime(0, start)
  g.gain.linearRampToValueAtTime(gain, start + 0.02)
  g.gain.setValueAtTime(gain, start + dur - 0.03)
  g.gain.linearRampToValueAtTime(0, start + dur)
  osc.connect(g).connect(c.destination)
  osc.start(start)
  osc.stop(start + dur + 0.05)
}

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * seconds)), c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buf
}

function playModem() {
  withContext((c) => {
    const t = c.currentTime + 0.05
    // Dial tones
    const dial = [697, 770, 852, 941, 770, 852, 697, 941]
    dial.forEach((f, i) => tone(c, 'sine', [f, f], t + i * 0.12, 0.09, 0.05))
    // Handshake screech
    tone(c, 'square', [2100, 2100], t + 1.2, 0.5, 0.03)
    tone(c, 'sawtooth', [1200, 2400], t + 1.7, 0.6, 0.03)
    tone(c, 'square', [2400, 980], t + 2.3, 0.5, 0.03)
    // Static
    const src = c.createBufferSource()
    const g = c.createGain()
    src.buffer = noiseBuffer(c, 1.4)
    g.gain.setValueAtTime(0.04, t + 1.8)
    g.gain.linearRampToValueAtTime(0, t + 3.2)
    src.connect(g).connect(c.destination)
    src.start(t + 1.8)
  })
}

function playKeyClick() {
  withContext((c) => {
    const t = c.currentTime
    const src = c.createBufferSource()
    const filter = c.createBiquadFilter()
    const g = c.createGain()
    src.buffer = noiseBuffer(c, 0.03)
    filter.type = 'bandpass'
    filter.frequency.value = 1800 + Math.random() * 800
    g.gain.setValueAtTime(0.08, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03)
    src.connect(filter).connect(g).connect(c.destination)
    src.start(t)
  })
}

function playGlitch() {
  withContext((c) => {
    const t = c.currentTime
    tone(c, 'sawtooth', [1800, 90], t, 0.35, 0.06)
    tone(c, 'square', [60, 400], t + 0.1, 0.25, 0.03)
    const src = c.createBufferSource()
    const g = c.createGain()
    src.buffer = noiseBuffer(c, 0.3)
    g.gain.setValueAtTime(0.05, t)
    g.gain.linearRampToValueAtTime(0, t + 0.3)
    src.connect(g).connect(c.destination)
    src.start(t)
  })
}

const api: AudioApi = { playModem, playKeyClick, playGlitch }

// Start listening as soon as this module loads, so the very first click
// (e.g. MOUNT DRIVE on the login screen) unlocks audio before any component
// that plays sound has mounted.
listenForInteraction()

/** Returns stable `{ playModem, playKeyClick, playGlitch }`. Safe to use in effect deps. */
export function useAudio(): AudioApi {
  return useMemo(() => {
    listenForInteraction()
    return api
  }, [])
}
