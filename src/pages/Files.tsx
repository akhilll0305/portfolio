import { useEffect, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { getMission, getPaper, missions, papers, person, type Shot } from '../data/content'
import { Footer } from '../components/Footer'
import { Arrow, Check, Ext, Link, Medal, Readouts, Reveal, Split } from '../components/ui'

const pad = (n: number) => String(n).padStart(2, '0')

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <>
      <h2><b>{pad(n)}</b>{title}</h2>
      <Reveal className="blk">{children}</Reveal>
    </>
  )
}

function Shots({ shots }: { shots: Shot[] }) {
  return (
    <div className="shots">
      {shots.map((s) => (
        <figure key={s.src} className={`shot ${s.wide ? 'wide' : ''}`}>
          <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
          <figcaption>{s.alt}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/* ================================================================== */
/* Mission file                                                        */
/* ================================================================== */

export function MissionPage() {
  const { slug = '' } = useParams()
  const m = getMission(slug)
  useEffect(() => {
    if (m) document.title = `${m.name} · ${person.short}`
  }, [m])
  if (!m) return <NotFound />

  const idx = missions.indexOf(m)
  const next = missions[(idx + 1) % missions.length]
  const backTo = '/work'
  let n = 0

  return (
    <main id="main" className="file">
      <header className="file-hero">
        <Reveal>
          <nav className="crumbs mono" aria-label="Breadcrumb">
            <Link to="/work">Work</Link><span>/</span><span aria-current="page">{m.name}</span>
          </nav>
        </Reveal>
        <Reveal delay={0.05}>
          <div className="eyebrow mono">{m.category}{m.kind === 'more' ? ' · Hackathon project' : ' · Case study'}</div>
        </Reveal>
        <Reveal delay={0.1}><h1 className="display"><Split text={m.name} delay={0.12} /></h1></Reveal>
        <Reveal delay={0.15}><p className="lede strong">{m.tagline}</p></Reveal>
        <Reveal delay={0.17}><p className="lede">{m.summary}</p></Reveal>
        {m.award && (
          <Reveal delay={0.18}>
            <div className="award"><Medal /><span>{m.award}</span></div>
          </Reveal>
        )}
        <Reveal delay={0.2}>
          <div className="btn-row">
            {m.links.map((l, i) => (
              <Ext key={l.href} href={l.href} className={`btn ${i === 0 ? 'primary' : ''}`}>
                {l.label} <Arrow />
              </Ext>
            ))}
          </div>
        </Reveal>
      </header>

      <div className="file-body">
        <div className="file-grid">
          {m.problem && (
            <Section n={++n} title="The problem">
              <p>{m.problem}</p>
            </Section>
          )}
          <Section n={++n} title="What it does">
            <p className="big">{m.what}</p>
          </Section>
          {m.rule && (
            <Section n={++n} title={m.ruleTitle ?? 'Rule'}>
              <div className="rule-box"><p className="big" style={{ fontSize: 'clamp(18px, 1.7vw, 24px)' }}>{m.rule}</p></div>
            </Section>
          )}
          {m.how.length > 0 && (
            <Section n={++n} title={m.howTitle ?? 'How it works'}>
              <ol className="steps">{m.how.map((h) => <li key={h}>{h}</li>)}</ol>
            </Section>
          )}
          <Section n={++n} title="Results">
            <Readouts stats={m.stats} />
            {m.results.length > 0 && (
              <ul className="checks" style={{ marginTop: 26 }}>
                {m.results.map((r) => <li key={r}><Check />{r}</li>)}
              </ul>
            )}
          </Section>
          <Section n={++n} title="Team & my role">
            <p>{m.team}</p>
            {m.role && <p style={{ color: 'var(--ink)' }}>{m.role}</p>}
          </Section>
          <Section n={++n} title="Tech stack">
            <div className="stack">{m.stack.map((s) => <span key={s}>{s}</span>)}</div>
          </Section>
          {m.limits && (
            <Section n={++n} title="Limitations">
              <p className="limits">{m.limits}</p>
            </Section>
          )}
          {m.shots.length > 0 && (
            <Section n={++n} title="Screenshots">
              <Shots shots={m.shots} />
            </Section>
          )}
        </div>
        <nav className="next" aria-label="Next">
          <Link to={backTo} className="btn"><Arrow dir="w" /> All projects</Link>
          <Link to={`/work/${next.slug}`}>
            <span className="mono" style={{ color: 'var(--ink-3)' }}>Next project · {next.category}</span>
            <span className="display">{next.name} →</span>
          </Link>
        </nav>
      </div>
      <Footer />
    </main>
  )
}

/* ================================================================== */
/* Paper                                                               */
/* ================================================================== */

export function PaperPage() {
  const { slug = '' } = useParams()
  const p = getPaper(slug)
  useEffect(() => {
    if (p) document.title = `${p.short} · ${person.short}`
  }, [p])
  if (!p) return <NotFound />

  const idx = papers.indexOf(p)
  const next = papers[(idx + 1) % papers.length]
  let n = 0

  return (
    <main id="main" className="file">
      <header className="file-hero">
        <Reveal>
          <nav className="crumbs mono" aria-label="Breadcrumb">
            <Link to="/research">Research</Link><span>/</span><span aria-current="page">{p.short}</span>
          </nav>
        </Reveal>
        <Reveal delay={0.05}>
          <div className="eyebrow mono">Paper {pad(idx + 1)} of {papers.length}</div>
        </Reveal>
        <Reveal delay={0.1}><h1 className="display long">{p.title}</h1></Reveal>
        <Reveal delay={0.13}><p className="lede strong">{p.summary}</p></Reveal>
        <Reveal delay={0.15}>
          <div className="btn-row" style={{ alignItems: 'center' }}>
            <span className="chip"><span className="dot" />{p.status}</span>
            <span className="chip">{p.venue}</span>
          </div>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="btn-row">
            {p.links.map((l, i) => (
              <Ext key={l.href} href={l.href} className={`btn ${i === 0 ? 'primary' : ''}`}>{l.label} <Arrow /></Ext>
            ))}
          </div>
        </Reveal>
      </header>
      <div className="file-body">
        <div className="file-grid">
          <Section n={++n} title="My part">
            <p style={{ color: 'var(--ink)' }}>{p.part}</p>
          </Section>
          {p.problem && (
            <Section n={++n} title="The problem"><p>{p.problem}</p></Section>
          )}
          {p.idea && (
            <Section n={++n} title="Core idea">
              <div className="rule-box"><p className="big">{p.idea}</p></div>
            </Section>
          )}
          {p.how && (
            <Section n={++n} title="How it works"><p>{p.how}</p></Section>
          )}
          {p.what && (
            <Section n={++n} title="What we did"><p className="big" style={{ fontSize: 'clamp(18px, 1.7vw, 24px)' }}>{p.what}</p></Section>
          )}
          <Section n={++n} title="Results">
            <ul className="checks">{p.results.map((r) => <li key={r}><Check />{r}</li>)}</ul>
          </Section>
          {p.limits && (
            <Section n={++n} title="Limitations"><p className="limits">{p.limits}</p></Section>
          )}
          {p.shots.length > 0 && (
            <Section n={++n} title="Figures"><Shots shots={p.shots} /></Section>
          )}
        </div>
        <nav className="next" aria-label="Next">
          <Link to="/research" className="btn"><Arrow dir="w" /> All research</Link>
          <Link to={`/research/${next.slug}`}>
            <span className="mono" style={{ color: 'var(--ink-3)' }}>Next paper</span>
            <span className="display" style={{ fontSize: 'clamp(28px, 4vw, 56px)' }}>{next.short} →</span>
          </Link>
        </nav>
      </div>
      <Footer />
    </main>
  )
}

/* ================================================================== */
/* Lost in space                                                       */
/* ================================================================== */

export function NotFound() {
  useEffect(() => {
    document.title = `Page not found · ${person.short}`
  }, [])
  return (
    <main id="main" className="file">
      <header className="file-hero" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <div className="eyebrow mono">404 · Page not found</div>
        <h1 className="display">Lost in<br />space.</h1>
        <p className="lede">There's nothing at this address.</p>
        <div className="btn-row">
          <Link to="/" className="btn primary"><Arrow dir="w" /> Back to home</Link>
          <Link to="/work" className="btn">See projects</Link>
        </div>
      </header>
    </main>
  )
}
