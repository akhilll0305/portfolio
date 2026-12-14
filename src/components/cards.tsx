import type { ReactNode } from 'react'
import type { Mission, Paper } from '../data/content'
import { Arrow, Link, Medal, Reveal, Split } from './ui'

/** Page intro used at the top of every page except Home. */
export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <Reveal><div className="eyebrow mono">{eyebrow}</div></Reveal>
      <Reveal delay={0.06}>
        <h1 className="display">{typeof title === 'string' ? <Split text={title} delay={0.1} /> : title}</h1>
      </Reveal>
      {children && <Reveal delay={0.12}><div className="lede">{children}</div></Reveal>}
    </header>
  )
}

/** Section heading with an optional "see all" link on the right. */
export function SectionHead({ title, sub, more }: { title: string; sub?: string; more?: { to: string; label: string } }) {
  return (
    <Reveal className="section-head">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {more && (
        <Link to={more.to} className="btn ghost">
          {more.label} <Arrow dir="e" />
        </Link>
      )}
    </Reveal>
  )
}

export function ProjectCard({ m, i = 0, size = 'large' }: { m: Mission; i?: number; size?: 'large' | 'small' }) {
  const cover = m.shots[0]
  const lead = m.stats[0]
  return (
    <Reveal delay={(i % 2) * 0.06} className={`pcard ${size}`}>
      <Link to={`/work/${m.slug}`} className="pcard-link" aria-label={`${m.name}: read the case study`}>
        <div className="pcard-cover">
          {cover ? (
            <img src={cover.src} alt="" loading="lazy" decoding="async" />
          ) : (
            <div className="pcard-stat">
              <span className="v">{lead?.value}</span>
              <span className="l">{lead?.label}</span>
            </div>
          )}
          <span className="pcard-cat mono">{m.category}</span>
        </div>
        <div className="pcard-body">
          <h3>{m.name}</h3>
          <p className="pcard-summary">{m.summary}</p>
          {m.award && (
            <p className="pcard-award">
              <Medal />
              <span>{m.awardShort ?? m.award}</span>
            </p>
          )}
          <div className="pcard-foot">
            {cover && lead ? (
              <span className="pcard-kpi"><b>{lead.value}</b> {lead.label}</span>
            ) : (
              <span className="pcard-kpi">{m.team.split(' (')[0]}</span>
            )}
            <span className="pcard-cta">Case study <Arrow dir="e" /></span>
          </div>
        </div>
      </Link>
    </Reveal>
  )
}

export function PaperRow({ p, i }: { p: Paper; i: number }) {
  return (
    <Reveal delay={i * 0.05} className="prow">
      <Link to={`/research/${p.slug}`} className="prow-link">
        <span className="prow-n mono">{String(i + 1).padStart(2, '0')}</span>
        <span className="prow-main">
          <span className="prow-title">{p.short}</span>
          <span className="prow-summary">{p.summary}</span>
        </span>
        <span className="prow-meta">
          <span className="chip"><span className="dot" />{p.status}</span>
          <span className="prow-venue">{p.venue}</span>
        </span>
        <span className="prow-go" aria-hidden="true"><Arrow dir="e" /></span>
      </Link>
    </Reveal>
  )
}
