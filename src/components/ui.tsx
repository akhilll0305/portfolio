import { Fragment, useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { warpTo } from '../lib/nav'
import { sfx } from '../lib/audio'

/** Internal link that travels through the warp transition. */
export function Link({ to, children, onClick, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const navigate = useNavigate()
  return (
    <a
      href={to}
      {...rest}
      onMouseEnter={() => sfx.hover()}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        sfx.click()
        warpTo(to, navigate)
      }}
    >
      {children}
    </a>
  )
}

/** External link: new tab, safe rel, small hover blip. */
export function Ext({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const isMail = href.startsWith('mailto:')
  return (
    <a
      href={href}
      className={className}
      target={isMail ? undefined : '_blank'}
      rel={isMail ? undefined : 'noopener noreferrer'}
      onMouseEnter={() => sfx.hover()}
    >
      {children}
    </a>
  )
}

/** Fades children in when they enter the viewport. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('in')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`rv ${className}`} style={{ ['--d' as string]: `${delay}s` }}>
      {children}
    </div>
  )
}

/**
 * Splits a title into masked letters that rise in one by one.
 * Animation is CSS-driven: it plays when an ancestor gets `.in` (Reveal)
 * or, in the home hero, when the body gets `.loaded`.
 */
export function Split({ text, step = 0.028, delay = 0 }: { text: string; step?: number; delay?: number }) {
  let n = 0
  return (
    <span className="split" aria-label={text} role="text">
      {text.split(' ').map((word, wi, arr) => (
        <Fragment key={wi}>
          <span className="w" aria-hidden="true">
            {[...word].map((ch, ci) => (
              <span className="ch" key={ci} style={{ ['--i' as string]: `${delay + n++ * step}s` }}>{ch}</span>
            ))}
          </span>
          {wi < arr.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  )
}

/**
 * Counts the number inside a value ("Top 20", "95.7%", "1st") up from zero
 * when it scrolls into view. Text without a number is shown as-is.
 */
export function Count({ value, duration = 1400 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.textContent = value
    const m = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/)
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [, pre, num, post] = m
    const target = parseFloat(num)
    const dec = num.includes('.') ? num.split('.')[1].length : 0
    let raf = 0
    let timer = 0
    const run = () => {
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / duration)
        const e = 1 - Math.pow(1 - k, 4)
        el.textContent = `${pre}${(target * e).toFixed(dec)}${post}`
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    el.textContent = `${pre}${(0).toFixed(dec)}${post}`
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        // wait for the loader on first paint so the count is actually seen
        const wait = document.body.classList.contains('loaded') ? 150 : 1200
        timer = window.setTimeout(run, wait)
        io.disconnect()
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      el.textContent = value
    }
  }, [value, duration])
  // the inner span is written only by the effect, never by React
  return (
    <span aria-label={value} role="text">
      <span ref={ref} aria-hidden="true" />
    </span>
  )
}

export const Arrow =({ dir = 'ne' }: { dir?: 'ne' | 'e' | 'w' }) => (
  <svg className="arr" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    {dir === 'ne' && <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.4" />}
    {dir === 'e' && <path d="M1 6H11M11 6L7 2M11 6L7 10" stroke="currentColor" strokeWidth="1.4" />}
    {dir === 'w' && <path d="M11 6H1M1 6L5 2M1 6L5 10" stroke="currentColor" strokeWidth="1.4" />}
  </svg>
)

export const Medal = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="10" r="4.2" stroke="currentColor" strokeWidth="1.3" />
    <path d="M5.5 6.4L3.5 1.5H6.5L8 4.5L9.5 1.5H12.5L10.5 6.4" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
)

export const Check = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M2 7.5L5.5 11L12 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export function Readouts({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div className="telemetry">
      {stats.map((s) => (
        <div className="readout" key={s.label}>
          <div className="v"><Count value={s.value} /></div>
          <div className="l">{s.label}</div>
        </div>
      ))}
    </div>
  )
}
