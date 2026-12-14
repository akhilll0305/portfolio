import { onScroll } from './nav'

/**
 * Site-wide pointer + scroll effects, done with event delegation so pages
 * don't need to opt in:
 *  - 3D tilt and a moving light sheen on panels (cards, about card, skills)
 *  - magnetic pull on buttons
 *  - scroll progress hairline and a `--sp` (hero scroll 0..1) CSS variable
 * Pointer effects only run with a fine pointer and without reduced motion.
 */

// only .pcard-link actually tilts (see CSS); the others get the light sheen
const TILT = '.pcard-link, .about-card, .skill'
const MAGNET = '.btn, .nav-cta, .prow-go, .nav-sound'

export function installFx() {
  const root = document.documentElement
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // ---- scroll: progress bar + hero scroll var --------------------------------
  const bar = document.createElement('div')
  bar.className = 'scroll-progress'
  bar.setAttribute('aria-hidden', 'true')
  document.body.appendChild(bar)
  const offScroll = onScroll((y) => {
    const max = root.scrollHeight - window.innerHeight
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
    if (!reduce) root.style.setProperty('--sp', Math.min(1, y / window.innerHeight).toFixed(4))
  })

  if (reduce || !fine) {
    return () => {
      offScroll()
      bar.remove()
    }
  }

  // ---- pointer: tilt + sheen + magnet ----------------------------------------
  let tiltEl: HTMLElement | null = null
  let magEl: HTMLElement | null = null
  let px = 0
  let py = 0
  let raf = 0

  const resetTilt = (el: HTMLElement) => {
    el.style.removeProperty('--rx')
    el.style.removeProperty('--ry')
    el.classList.remove('lit')
  }
  const resetMag = (el: HTMLElement) => {
    el.style.translate = ''
  }

  const frame = () => {
    raf = 0
    if (tiltEl) {
      const r = tiltEl.getBoundingClientRect()
      const x = (px - r.left) / r.width
      const y = (py - r.top) / r.height
      // big panels tilt less than small ones
      const amt = r.width > 700 ? 2.2 : 5
      tiltEl.style.setProperty('--rx', `${((0.5 - y) * amt).toFixed(2)}deg`)
      tiltEl.style.setProperty('--ry', `${((x - 0.5) * amt).toFixed(2)}deg`)
      tiltEl.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
      tiltEl.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
      tiltEl.classList.add('lit')
    }
    if (magEl) {
      const r = magEl.getBoundingClientRect()
      const dx = px - (r.left + r.width / 2)
      const dy = py - (r.top + r.height / 2)
      magEl.style.translate = `${(dx * 0.22).toFixed(1)}px ${(dy * 0.32).toFixed(1)}px`
    }
  }

  const onMove = (e: PointerEvent) => {
    px = e.clientX
    py = e.clientY
    const t = e.target instanceof Element ? e.target : null
    const nextTilt = (t?.closest(TILT) as HTMLElement | null) ?? null
    const nextMag = (t?.closest(MAGNET) as HTMLElement | null) ?? null
    if (tiltEl && tiltEl !== nextTilt) resetTilt(tiltEl)
    if (magEl && magEl !== nextMag) resetMag(magEl)
    tiltEl = nextTilt
    magEl = nextMag
    if (!raf) raf = requestAnimationFrame(frame)
  }
  const onLeave = () => {
    if (tiltEl) resetTilt(tiltEl)
    if (magEl) resetMag(magEl)
    tiltEl = magEl = null
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)

  return () => {
    offScroll()
    bar.remove()
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    cancelAnimationFrame(raf)
  }
}
