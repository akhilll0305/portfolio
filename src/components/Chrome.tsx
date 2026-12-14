import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { missions, navItems, papers, person } from '../data/content'
import { journey, useUI, isTouch, prefersReducedMotion } from '../lib/store'
import { lenis, onScroll, onWarp, warpTo } from '../lib/nav'
import { setSound as setAudio, sfx } from '../lib/audio'
import { Arrow, Ext, Link } from './ui'

const pad = (n: number) => String(n).padStart(2, '0')

/* ================================================================== */
/* Loader: brief, automatic, never blocks for long                     */
/* ================================================================== */

export function Loader() {
  const ready = useUI((s) => s.sceneReady)
  const progress = useUI((s) => s.progress)
  const [gone, setGone] = useState(false)
  const [timeout, setTimedOut] = useState(false)

  useEffect(() => {
    // if WebGL is slow or missing, never keep the visitor waiting
    const t = setTimeout(() => setTimedOut(true), 6000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!(ready || timeout)) return
    const t = setTimeout(() => setGone(true), prefersReducedMotion ? 0 : 350)
    return () => clearTimeout(t)
  }, [ready, timeout])

  useEffect(() => {
    document.body.classList.toggle('loaded', gone)
  }, [gone])

  return (
    <div className={`loader ${gone ? 'gone' : ''}`} aria-hidden={gone} role="status" aria-label="Loading">
      <div className="loader-inner">
        <div className="loader-name">{person.short}</div>
        <div className="loader-role mono">AI Engineer</div>
        <div className="bar"><i style={{ transform: `scaleX(${Math.max(0.06, ready ? 1 : progress * 0.95)})` }} /></div>
      </div>
    </div>
  )
}

/* ================================================================== */
/* Top navigation                                                      */
/* ================================================================== */

export function Nav() {
  const { pathname } = useLocation()
  const sound = useUI((s) => s.sound)
  const setSound = useUI((s) => s.setSound)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => onScroll((y) => setScrolled(y > 40)), [])

  const toggleSound = () => {
    setSound(!sound)
    setAudio(!sound)
  }
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/'))

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="nav-brand" aria-label={`${person.name}, home`}>
        <img src={person.avatar} alt="" width={32} height={32} />
        <span>
          <span className="n">{person.short}</span>
          <span className="r">AI Engineer</span>
        </span>
      </Link>
      <nav className="nav-links" aria-label="Main">
        {navItems.slice(1).map((it) => (
          <Link key={it.to} to={it.to} className={isActive(it.to) ? 'on' : ''} aria-current={isActive(it.to) ? 'page' : undefined}>
            {it.label}
          </Link>
        ))}
        <Ext href={person.resume} className="nav-cta">Resume <Arrow /></Ext>
      </nav>
      <button className={`nav-sound ${sound ? 'on' : ''}`} onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} title={sound ? 'Sound on' : 'Sound off'}>
        <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      </button>
    </header>
  )
}

/* ================================================================== */
/* Pull handle + mission control panel                                 */
/* ================================================================== */

/** resting cord length: matches `.pull .cord` in global.css (shorter on phones) */
const cordRest = () => (window.innerWidth <= 560 ? 12 : 26)

export function PullTab() {
  const open = useUI((s) => s.menuOpen)
  const setMenu = useUI((s) => s.setMenu)
  const cord = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLButtonElement>(null)
  const drag = useRef({ y0: 0, dy: 0, active: false, moved: false })

  const toggle = (next = !useUI.getState().menuOpen) => {
    setMenu(next)
    if (next) sfx.open()
    else sfx.click()
  }

  // yank animation on open/close
  useEffect(() => {
    if (!tag.current || !cord.current) return
    gsap.fromTo(tag.current, { rotate: open ? -8 : 8 }, { rotate: 0, duration: 1.2, ease: 'elastic.out(1, 0.35)' })
    if (open) lenis?.stop()
    else lenis?.start()
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && useUI.getState().menuOpen && setMenu(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setMenu])

  const setStretch = (dy: number) => {
    const s = Math.max(0, Math.min(dy, 150))
    const eased = s - (s * s) / 600 // resistance
    if (cord.current) cord.current.style.height = `${cordRest() + eased}px`
  }

  const onDown = (e: React.PointerEvent) => {
    drag.current = { y0: e.clientY, dy: 0, active: true, moved: false }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current.active) return
    drag.current.dy = e.clientY - drag.current.y0
    if (Math.abs(drag.current.dy) > 4) drag.current.moved = true
    setStretch(drag.current.dy)
  }
  const onUp = () => {
    if (!drag.current.active) return
    const { dy, moved } = drag.current
    drag.current.active = false
    if (cord.current) gsap.to(cord.current, { height: cordRest(), duration: 1.1, ease: 'elastic.out(1, 0.3)' })
    if (!moved || dy > 50) toggle()
  }

  return (
    <>
      <div className={`pull ${open ? 'open' : ''}`}>
        <div className="cord" ref={cord} />
        <button
          ref={tag}
          className="tag"
          aria-expanded={open}
          aria-controls="mission-control"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle())}
          onMouseEnter={() => sfx.hover()}
        >
          <span className="ring" aria-hidden="true" />
          {open ? 'CLOSE' : 'PULL'}
          <span className="sub">{open ? 'esc' : 'menu'}</span>
        </button>
      </div>
      <div className={`panel-scrim ${open ? 'open' : ''}`} onClick={() => setMenu(false)} />
      <MissionPanel open={open} close={() => setMenu(false)} />
    </>
  )
}

function MissionPanel({ open, close }: { open: boolean; close: () => void }) {
  const navigate = useNavigate()
  const go = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    close()
    sfx.click()
    setTimeout(() => warpTo(to, navigate), 250)
  }
  const items: { to: string; label: string; k: string }[] = [
    { to: '/', label: 'Home', k: 'Start here' },
    { to: '/work', label: 'Work', k: `${missions.length} projects` },
    { to: '/research', label: 'Research', k: `${papers.length} papers` },
    { to: '/about', label: 'About', k: 'Me, skills, awards' },
    { to: '/contact', label: 'Contact', k: 'Say hello' },
  ]
  return (
    <div id="mission-control" className={`panel ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="panel-inner">
        <nav aria-label="Site">
          <div className="mono" style={{ color: 'var(--ink-3)', marginBottom: 14 }}>Menu</div>
          <ol>
            {items.map((it, i) => (
              <li key={it.to}>
                <a href={it.to} onClick={go(it.to)} onMouseEnter={() => sfx.hover()}>
                  <span className="i">{pad(i + 1)}</span>
                  {it.label}
                  <span className="k">{it.k}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="panel-side">
          <div className="btn-row">
            <Ext href={person.resume} className="btn primary">Resume (PDF) <Arrow /></Ext>
            <Ext href={`mailto:${person.email}`} className="btn">Email <Arrow /></Ext>
          </div>
          <div className="btn-row">
            <Ext href={person.github} className="btn">GitHub <Arrow /></Ext>
            <Ext href={person.linkedin} className="btn">LinkedIn <Arrow /></Ext>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ================================================================== */
/* Warp overlay: hyperspace streaks drawn on a 2D canvas               */
/* ================================================================== */

export function WarpOverlay() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const N = isTouch ? 140 : 260
    const stars = Array.from({ length: N }, () => ({
      a: Math.random() * Math.PI * 2,
      d: 0.05 + Math.random() * 0.95,
      s: 0.4 + Math.random() * 1.2,
      c: Math.random() < 0.2 ? '190,210,255' : Math.random() < 0.1 ? '255,226,196' : '245,247,255',
    }))
    let raf = 0
    let running = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      cv.width = innerWidth * dpr
      cv.height = innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      const w = innerWidth
      const h = innerHeight
      const cx = w / 2
      const cy = h / 2
      const R = Math.hypot(cx, cy)
      const k = journey.warp
      ctx.clearRect(0, 0, w, h)
      if (k <= 0.001) {
        running = false
        return
      }
      // darken
      ctx.fillStyle = `rgba(2,3,8,${Math.min(1, Math.pow(k, 1.6) * 1.05)})`
      ctx.fillRect(0, 0, w, h)
      if (!prefersReducedMotion) {
        ctx.lineCap = 'round'
        for (const st of stars) {
          st.d += 0.004 + k * 0.05 * st.s
          if (st.d > 1.1) st.d = 0.02 + Math.random() * 0.15
          const r0 = st.d * R
          const len = (40 + k * k * 520) * st.s * st.d
          const x0 = cx + Math.cos(st.a) * r0
          const y0 = cy + Math.sin(st.a) * r0
          const x1 = cx + Math.cos(st.a) * (r0 + len)
          const y1 = cy + Math.sin(st.a) * (r0 + len)
          ctx.strokeStyle = `rgba(${st.c},${Math.min(1, k * 1.4) * (0.35 + st.d * 0.65)})`
          ctx.lineWidth = st.s * (0.6 + k * 1.6)
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }
        // flash at the peak
        if (k > 0.75) {
          const f = (k - 0.75) / 0.25
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
          g.addColorStop(0, `rgba(255,245,235,${f * 0.9})`)
          g.addColorStop(0.35, `rgba(200,215,255,${f * 0.3})`)
          g.addColorStop(1, 'rgba(2,3,8,0)')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, h)
        }
      }
      raf = requestAnimationFrame(draw)
    }

    const off = onWarp((phase) => {
      if (phase !== 'idle' && !running) {
        running = true
        raf = requestAnimationFrame(draw)
      }
    })
    return () => {
      off()
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])
  return <canvas ref={ref} className="warp" aria-hidden="true" />
}

/* ================================================================== */
/* Cursor + pointer tracking                                           */
/* ================================================================== */

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMoveAll = (e: PointerEvent) => {
      journey.pointer.x = (e.clientX / innerWidth) * 2 - 1
      journey.pointer.y = -((e.clientY / innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMoveAll, { passive: true })
    if (isTouch) return () => window.removeEventListener('pointermove', onMoveAll)

    document.body.classList.add('has-cursor')
    const pos = { x: innerWidth / 2, y: innerHeight / 2 }
    const lag = { ...pos }
    let raf = 0
    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX
      pos.y = e.clientY
      if (dot.current) dot.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`
    }
    const onOver = (e: Event) => {
      const hot = !!(e.target as Element).closest?.('a, button, [data-hot]')
      ref.current?.classList.toggle('hot', hot)
    }
    const onDown = () => ref.current?.classList.add('down')
    const onUp = () => ref.current?.classList.remove('down')
    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.18
      lag.y += (pos.y - lag.y) * 0.18
      if (ring.current) ring.current.style.transform = `translate(${lag.x}px, ${lag.y}px)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      cancelAnimationFrame(raf)
      document.body.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMoveAll)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  if (isTouch) return null
  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <div style={{ position: 'fixed', left: 0, top: 0 }} ref={ring}>
        <div className="ring" />
      </div>
      <div style={{ position: 'fixed', left: 0, top: 0 }} ref={dot}>
        <div className="dot" />
      </div>
    </div>
  )
}
