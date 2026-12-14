import { useEffect, useRef } from 'react'
import Matter from 'matter-js'
import { person } from '../data/content'
import { isTouch, prefersReducedMotion } from '../lib/store'
import { sfx } from '../lib/audio'

/**
 * Footer playground: planets drop in, pile up above the copyright line,
 * get shoved by the cursor, and gather into a gravity well while you hold
 * the pointer down. Three of them are links.
 * Matter.js only steps while the footer is on screen.
 */

type BodyInfo = {
  kind: 'planet' | 'link'
  r: number
  sprite: string
  /** sprite has rings: image is twice as wide, planet radius is width / 4.5 */
  ringed?: boolean
  label?: string
  href?: string
}

const SPRITES = ['earth', 'moon', 'mars', 'jupiter', 'saturn', 'mercury', 'venus', 'uranus', 'neptune']
const images: Record<string, HTMLImageElement> = {}
function loadSprites() {
  SPRITES.forEach((n) => {
    if (images[n]) return
    const im = new Image()
    im.decoding = 'async'
    im.src = `/tex/sprites/${n}.webp`
    images[n] = im
  })
}

function planetSet(scale: number): BodyInfo[] {
  const set: BodyInfo[] = [
    { kind: 'planet', r: 66, sprite: 'jupiter' },
    { kind: 'planet', r: 46, sprite: 'saturn', ringed: true },
    { kind: 'planet', r: 30, sprite: 'mars' },
    { kind: 'planet', r: 18, sprite: 'moon' },
    { kind: 'planet', r: 40, sprite: 'neptune' },
    { kind: 'planet', r: 14, sprite: 'mercury' },
    { kind: 'planet', r: 34, sprite: 'venus' },
    { kind: 'planet', r: 38, sprite: 'uranus' },
    { kind: 'planet', r: 22, sprite: 'moon' },
    { kind: 'link', r: 52, sprite: 'earth', label: 'Email', href: `mailto:${person.email}` },
    { kind: 'link', r: 50, sprite: 'neptune', label: 'LinkedIn', href: person.linkedin },
    { kind: 'link', r: 50, sprite: 'mars', label: 'GitHub', href: person.github },
  ]
  return set.map((b) => ({ ...b, r: Math.round(b.r * scale) }))
}

function drawBody(ctx: CanvasRenderingContext2D, info: BodyInfo, x: number, y: number, angle: number, hover: boolean) {
  const r = info.r
  const im = images[info.sprite]
  ctx.save()
  ctx.translate(x, y)
  // light stays upper-left, so the sprite turns only a little: real planets don't tumble
  ctx.rotate(Math.sin(angle) * 0.12)
  if (im && im.complete && im.naturalWidth) {
    if (info.ringed) {
      const k = r / (im.naturalWidth / 4.5)
      ctx.drawImage(im, (-im.naturalWidth * k) / 2, (-im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k)
    } else {
      const d = r * 2 * (im.naturalWidth / (im.naturalWidth - 3))
      ctx.drawImage(im, -d / 2, -d / 2, d, d)
    }
  } else {
    ctx.fillStyle = '#1a1c24'
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  if (info.kind === 'link' && info.label) {
    ctx.save()
    ctx.translate(x, y)
    ctx.fillStyle = hover ? 'rgba(2,3,8,0.35)' : 'rgba(2,3,8,0.55)'
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = hover ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.35)'
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.fillStyle = '#f4f3ef'
    ctx.font = `500 ${Math.max(11, r * 0.27)}px "Geist Variable", system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(info.label, 0, -r * 0.06)
    ctx.font = `400 ${Math.max(9, r * 0.2)}px "Geist Variable", system-ui, sans-serif`
    ctx.fillStyle = 'rgba(244,243,239,0.7)'
    ctx.fillText('↗', 0, r * 0.32)
    ctx.restore()
  }
}

export function Footer() {
  const wrap = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = wrap.current!
    const canvas = cv.current!
    const ctx = canvas.getContext('2d')!
    const { Engine, Bodies, Body, Composite, Query, Vector } = Matter

    const engine = Engine.create({ gravity: { x: 0, y: 0.55 } })
    let W = 0
    let H = 0
    let walls: Matter.Body[] = []
    const items: { body: Matter.Body; info: BodyInfo }[] = []
    let dropped = false
    let visible = false
    let raf = 0
    let last = performance.now()

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, down: false, downAt: 0, startX: 0, startY: 0, inside: false }
    let hovered: Matter.Body | null = null

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2)
      W = el.clientWidth
      H = el.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      Composite.remove(engine.world, walls)
      const t = 200
      // planets rest just above the credit lines, which wrap to several lines on phones
      const copyH = (el.querySelector('.copy') as HTMLElement | null)?.offsetHeight ?? 20
      const floor = H - Math.max(46, copyH + 30)
      walls = [
        Bodies.rectangle(W / 2, floor + t / 2, W * 3, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, H / 2 - 400, t, H * 3, { isStatic: true }),
        Bodies.rectangle(W + t / 2, H / 2 - 400, t, H * 3, { isStatic: true }),
      ]
      Composite.add(engine.world, walls)
      // keep bodies inside after a resize
      items.forEach(({ body, info }) => {
        const x = Math.min(Math.max(body.position.x, info.r), W - info.r)
        const y = Math.min(body.position.y, floor - info.r)
        Body.setPosition(body, { x, y })
      })
    }

    const drop = () => {
      loadSprites()
      if (dropped) return
      dropped = true
      const scale = Math.max(0.6, Math.min(1.15, W / 1300))
      const set = planetSet(scale)
      set.forEach((info, i) => {
        const x = info.r + ((i * 0.618 * W) % Math.max(1, W - info.r * 2))
        const y = -info.r * 2 - i * 70
        const body = Bodies.circle(x, y, info.r, {
          restitution: 0.55,
          friction: 0.02,
          frictionAir: 0.012,
          density: 0.001 * (info.kind === 'link' ? 1.6 : 1),
        })
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.05)
        items.push({ body, info })
        Composite.add(engine.world, body)
      })
    }

    const step = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now

      // cursor interaction
      if (pointer.inside) {
        for (const { body, info } of items) {
          const d = Vector.sub(body.position, { x: pointer.x, y: pointer.y })
          const dist = Math.max(1, Vector.magnitude(d))
          if (pointer.down) {
            // gravity well: pull toward the cursor
            const reach = 520
            if (dist < reach) {
              const f = 0.0016 * body.mass * (0.35 + 0.65 * (1 - dist / reach))
              Body.applyForce(body, body.position, Vector.mult(Vector.normalise(d), -f))
            }
          } else {
            // shove: bodies near the cursor get pushed along its motion
            const reach = info.r + 70
            if (dist < reach) {
              const sp = Math.min(40, Math.hypot(pointer.vx, pointer.vy))
              const f = 0.00009 * body.mass * sp * (1 - dist / reach)
              const dir = Vector.normalise(Vector.add(Vector.normalise(d), Vector.mult({ x: pointer.vx, y: pointer.vy }, 0.04)))
              Body.applyForce(body, body.position, Vector.mult(dir, f))
            }
          }
        }
        pointer.vx *= 0.8
        pointer.vy *= 0.8
      }

      Engine.update(engine, dt)

      ctx.clearRect(0, 0, W, H)
      for (const { body, info } of items) {
        drawBody(ctx, info, body.position.x, body.position.y, body.angle, body === hovered)
      }
      if (pointer.inside && pointer.down) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 120)
        g.addColorStop(0, 'rgba(200,215,255,0.18)')
        g.addColorStop(1, 'rgba(200,215,255,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 120, 0, Math.PI * 2)
        ctx.fill()
      }
      if (visible) raf = requestAnimationFrame(step)
    }

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      pointer.vx = p.x - pointer.x
      pointer.vy = p.y - pointer.y
      if (Math.abs(pointer.vx) > 200) pointer.vx = 0
      if (Math.abs(pointer.vy) > 200) pointer.vy = 0
      pointer.x = p.x
      pointer.y = p.y
      pointer.inside = true
      const hit = Query.point(
        items.filter((i) => i.info.kind === 'link').map((i) => i.body),
        p,
      )[0]
      if (hit !== hovered) {
        hovered = hit ?? null
        if (hovered) sfx.hover()
        canvas.style.cursor = hovered && !document.body.classList.contains('has-cursor') ? 'pointer' : ''
        canvas.toggleAttribute('data-hot', !!hovered)
      }
    }
    const onDown = (e: PointerEvent) => {
      const p = local(e)
      pointer.down = true
      pointer.downAt = performance.now()
      pointer.startX = p.x
      pointer.startY = p.y
    }
    const onUp = (e: PointerEvent) => {
      const p = local(e)
      const wasClick = performance.now() - pointer.downAt < 300 && Math.hypot(p.x - pointer.startX, p.y - pointer.startY) < 8
      pointer.down = false
      if (!wasClick) return
      const hit = items.find((i) => i.info.kind === 'link' && Query.point([i.body], p).length)
      if (hit?.info.href) {
        sfx.click()
        if (hit.info.href.startsWith('mailto:')) window.location.href = hit.info.href
        else window.open(hit.info.href, '_blank', 'noopener,noreferrer')
      } else {
        // a click on empty space gives everything nearby a kick
        for (const { body } of items) {
          const d = Vector.sub(body.position, p)
          const dist = Vector.magnitude(d)
          if (dist < 220) Body.applyForce(body, body.position, Vector.mult(Vector.normalise(d), 0.04 * body.mass * (1 - dist / 220)))
        }
      }
    }
    const onLeave = () => {
      pointer.inside = false
      pointer.down = false
      hovered = null
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        if (visible) {
          drop()
          last = performance.now()
          cancelAnimationFrame(raf)
          raf = requestAnimationFrame(step)
        }
      },
      { threshold: 0.05 },
    )
    io.observe(el)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointerleave', onLeave)

    if (prefersReducedMotion) engine.gravity.y = 1.2

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      Engine.clear(engine)
    }
  }, [])

  const year = new Date().getFullYear()
  return (
    <footer className="footer" ref={wrap}>
      <canvas ref={cv} aria-label="Interactive planets. GitHub, LinkedIn and Email planets are links." role="img" />
      <div className="hint mono">{isTouch ? 'Tap the planets · tap a labelled one to open it' : 'Move to push · hold to make a gravity well · click a labelled planet'}</div>
      <div className="copy">
        <span>© {year} {person.name}</span>
        <span>Planet textures: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">Solar System Scope</a> (CC BY 4.0) · Hubble model: NASA</span>
        <span>{person.location.split(' · ')[0]}</span>
      </div>
    </footer>
  )
}
