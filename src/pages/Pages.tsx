import { useEffect } from 'react'
import {
  awards, courses, education, experience, leadership, missions, now, papers, person, skills, smallBuilds,
} from '../data/content'
import { Arrow, Ext, Link, Medal, Reveal } from '../components/ui'
import { PageHeader, PaperRow, ProjectCard, SectionHead } from '../components/cards'
import { Footer } from '../components/Footer'

const useTitle = (t: string) =>
  useEffect(() => {
    document.title = `${t} · ${person.short}`
  }, [t])

/* ================================================================== */
/* Work                                                                */
/* ================================================================== */

export function WorkPage() {
  useTitle('Work')
  const featured = missions.filter((m) => m.kind === 'featured')
  const more = missions.filter((m) => m.kind === 'more')
  return (
    <main id="main" className="page">
      <PageHeader eyebrow={`Work · ${missions.length} projects`} title="Projects">
        Things I've built, mostly AI systems that have to prove their answers. Each one has a case study with the problem, how it works and the measured results.
      </PageHeader>
      <div className="page-body">
        <section className="section" aria-label="Featured projects">
          <SectionHead title="Featured" sub="My four strongest projects, with live apps, code and evaluations." />
          <div className="pgrid">
            {featured.map((m, i) => <ProjectCard key={m.slug} m={m} i={i} />)}
          </div>
        </section>

        <section className="section" aria-label="Hackathon projects">
          <SectionHead title="Hackathon projects" sub="Built with my team in 24 to 48 hours." />
          <div className="pgrid">
            {more.map((m, i) => <ProjectCard key={m.slug} m={m} i={i} size="small" />)}
          </div>
        </section>

        <section className="section" aria-label="Smaller builds">
          <SectionHead title="Smaller builds" sub="Side projects and experiments." />
          <Reveal className="builds">
            {smallBuilds.map((b) => (
              <div className="build" key={b.name}>
                <h3 className="mono">{b.name}</h3>
                <p>{b.text}</p>
                <span className="build-stack">{b.stack}</span>
              </div>
            ))}
          </Reveal>
        </section>

        <section className="section" aria-label="Awards">
          <SectionHead title="Awards" />
          <AwardsTable />
        </section>
      </div>
      <Footer />
    </main>
  )
}

function AwardsTable() {
  const slugOf = (name: string) => missions.find((m) => m.name === name)?.slug
  return (
    <Reveal className="awards">
      <table>
        <thead>
          <tr><th>Result</th><th>Event</th><th>Project</th><th>When</th></tr>
        </thead>
        <tbody>
          {awards.map((a) => {
            const slug = slugOf(a.project)
            return (
              <tr key={a.result + a.event}>
                <td><Medal /> {a.result}</td>
                <td>{a.event}</td>
                <td>{slug ? <Link to={`/work/${slug}`}>{a.project}</Link> : a.project}</td>
                <td className="mono">{a.when}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Reveal>
  )
}

/* ================================================================== */
/* Research                                                            */
/* ================================================================== */

export function ResearchPage() {
  useTitle('Research')
  return (
    <main id="main" className="page">
      <PageHeader eyebrow={`Research · ${papers.length} papers`} title="Research">
        Papers on multi-agent AI safety, reinforcement learning for traffic control, and constraint solving. Two were presented in person, one at a workshop in Italy.
      </PageHeader>
      <div className="page-body">
        <section className="section" aria-label="Papers">
          <div className="plist">
            {papers.map((p, i) => <PaperRow key={p.slug} p={p} i={i} />)}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  )
}

/* ================================================================== */
/* About                                                               */
/* ================================================================== */

export function AboutPage() {
  useTitle('About')
  return (
    <main id="main" className="page">
      <PageHeader eyebrow="About" title="Hi, I'm Akhil.">
        {person.intro}
      </PageHeader>
      <div className="page-body">
        <section className="section about-grid" aria-label="About me">
          <Reveal className="about-photo">
            <img src={person.avatar} alt={person.name} width={240} height={240} loading="lazy" />
            <div className="mono">{person.location}</div>
          </Reveal>
          <Reveal className="about-text">
            {person.about.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            <h3>Right now</h3>
            <ul className="dash">{now.map((n) => <li key={n}>{n}</li>)}</ul>
          </Reveal>
        </section>

        <section className="section" aria-label="Experience and education">
          <SectionHead title="Experience & education" />
          <div className="timeline">
            {[
              { role: experience.role, org: experience.org, when: experience.when, points: experience.points },
              { role: leadership.role, org: leadership.org, when: leadership.when, points: leadership.points },
              { role: education.degree, org: education.school, when: education.when, points: [] as string[] },
            ].map((e) => (
              <Reveal className="tl-item" key={e.role}>
                <div className="tl-when mono">{e.when}</div>
                <div>
                  <h3>{e.role}</h3>
                  <div className="tl-org">{e.org}</div>
                  {e.points.length > 0 && <ul className="dash">{e.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="section" aria-label="Skills">
          <SectionHead title="Skills" sub="And where you can see them used." />
          <Reveal className="skills">
            {skills.map((s) => (
              <div className="skill" key={s.area}>
                <h3>{s.area}</h3>
                <p>{s.items}</p>
                <span className="mono">Used in: {s.shown}</span>
              </div>
            ))}
          </Reveal>
        </section>

        <section className="section" aria-label="Awards">
          <SectionHead title="Awards" />
          <AwardsTable />
        </section>

        <section className="section" aria-label="Courses">
          <SectionHead title="Courses" />
          <Reveal className="courses">
            {courses.map((c) => (
              <div className="course" key={c.name}>
                <span>{c.name}</span>
                <span className="mono">{c.by}</span>
                {c.href && <Ext href={c.href} className="link">Certificate <Arrow /></Ext>}
              </div>
            ))}
          </Reveal>
        </section>
      </div>
      <Footer />
    </main>
  )
}

/* ================================================================== */
/* Contact                                                             */
/* ================================================================== */

export function ContactPage() {
  useTitle('Contact')
  const rows = [
    { k: 'Email', v: person.email, href: `mailto:${person.email}` },
    { k: 'College email', v: person.collegeEmail, href: `mailto:${person.collegeEmail}` },
    { k: 'LinkedIn', v: 'r-akhil-reddy', href: person.linkedin },
    { k: 'GitHub', v: 'akhilll0305', href: person.github },
    { k: 'Resume', v: 'AI Engineer resume (PDF)', href: person.resume },
  ]
  return (
    <main id="main" className="page">
      <PageHeader eyebrow="Contact" title="Let's talk.">
        I'm looking for AI Engineer, ML Engineer and Forward Deployed Engineer internships. Remote works. The fastest way to reach me is email.
      </PageHeader>
      <div className="page-body">
        <section className="section" aria-label="Contact details">
          <Reveal className="contact-list">
            {rows.map((r) => (
              <Ext key={r.k} href={r.href} className="contact-row">
                <span className="mono">{r.k}</span>
                <span className="v">{r.v}</span>
                <Arrow />
              </Ext>
            ))}
          </Reveal>
          <p className="muted" style={{ marginTop: 24 }}>{person.location}</p>
        </section>
      </div>
      <Footer />
    </main>
  )
}
