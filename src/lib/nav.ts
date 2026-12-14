import Lenis from 'lenis'
import { journey, prefersReducedMotion } from './store'
import { sfx } from './audio'

/* ------------------------------------------------------------------ */
/* Smooth scroll (one Lenis instance for the whole app)                */
/* ------------------------------------------------------------------ */

export let lenis: Lenis | null = null
const scrollListeners = new Set<(y: number) => void>()

export function startLenis() {
  if (lenis) return lenis
  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: !prefersReducedMotion,
    touchMultiplier: 1.4,
  })
  lenis.on('scroll', (l: Lenis) => scrollListeners.forEach((fn) => fn(l.scroll)))
  const raf = (t: number) => {
    lenis?.raf(t)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
  return lenis
}

export function onScroll(fn: (y: number) => void) {
  scrollListeners.add(fn)
  return () => {
    scrollListeners.delete(fn)
  }
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { immediate, force: true, duration: 2.2, offset: id === 'launch' ? 0 : -40 })
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' })
}

export function scrollTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}

/* ------------------------------------------------------------------ */
/* Warp transition between pages                                       */
/* ------------------------------------------------------------------ */

type WarpPhase = 'idle' | 'out' | 'in'
const warpListeners = new Set<(phase: WarpPhase) => void>()
let busy = false

export function onWarp(fn: (phase: WarpPhase) => void) {
  warpListeners.add(fn)
  return () => {
    warpListeners.delete(fn)
  }
}

const OUT_MS = prefersReducedMotion ? 220 : 750
const IN_MS = prefersReducedMotion ? 220 : 850

function tween(from: number, to: number, ms: number, ease: (t: number) => number) {
  return new Promise<void>((resolve) => {
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      journey.warp = from + (to - from) * ease(t)
      if (t < 1) requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
}

const easeIn = (t: number) => t * t * t
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

/**
 * Jump to another route through hyperspace: stars stretch, flash,
 * navigate while the screen is covered, then decelerate into the new page.
 */
export async function warpTo(path: string, navigate: (p: string) => void) {
  if (busy) return
  const [pathname, hash] = path.split('#')
  if (pathname === window.location.pathname) {
    if (hash) scrollToId(hash)
    else lenis?.scrollTo(0, { duration: 1.6 })
    return
  }
  busy = true
  sfx.warp()
  lenis?.stop()
  warpListeners.forEach((fn) => fn('out'))
  await tween(0, 1, OUT_MS, easeIn)
  navigate(path)
  // let the new route mount, then reset scroll under the cover
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  if (hash) scrollToId(hash, true)
  else scrollTop()
  lenis?.start()
  warpListeners.forEach((fn) => fn('in'))
  await tween(1, 0, IN_MS, easeOut)
  warpListeners.forEach((fn) => fn('idle'))
  busy = false
}
