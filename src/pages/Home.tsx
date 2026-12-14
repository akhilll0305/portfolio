import { useEffect } from 'react'
import { featured, papers, person } from '../data/content'
import { Arrow, Count, Ext, Link, Reveal, Split } from '../components/ui'
import { PaperRow, ProjectCard, SectionHead } from '../components/cards'
import { Footer } from '../components/Footer'

export default function Home() {
  useEffect(() => {
    document.title = `${person.name} · AI Engineer`
  }, [])

  return (
    <main id="main" className="page home">
      {/* ---------------- Hero ---------------- */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-status mono rise" style={{ ['--d' as string]: '0s' }}>
            <span className="dot" /> Open to AI / ML internships
          </div>
          <h1 id="hero-title" className="hero-name">
            <Split text={person.short} step={0.045} delay={0.2} />
          </h1>
          <p className="hero-role rise" style={{ ['--d' as string]: '0.16s' }}>
            AI Engineer · B.Tech Data Science &amp; AI, IIIT Naya Raipur
          </p>
          <p className="hero-line rise" style={{ ['--d' as string]: '0.24s' }}>
            {person.headline}
          </p>
          <p className="hero-intro rise" style={{ ['--d' as string]: '0.32s' }}>
            I build retrieval systems, AI agents and ML models that cite their sources, check their own work and report honest numbers.
          </p>
          <div className="btn-row rise" style={{ ['--d' as string]: '0.4s' }}>
            <Link to="/work" className="btn primary">See my projects <Arrow dir="e" /></Link>
            <Ext href={person.resume} className="btn">Resume (PDF) <Arrow /></Ext>
          </div>
        </div>
        <ul className="hero-stats rise" style={{ ['--d' as string]: '0.55s' }} aria-label="Highlights">
          {person.highlights.map((h) => (
            <li key={h.label}>
              <b><Count value={h.value} /></b>
              <span>{h.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="page-body">
        {/* ---------------- Projects ---------------- */}
        <section className="section" aria-label="Selected projects">
          <SectionHead
            title="Selected projects"
            sub="Four things I built, what they do, and how well they work."
            more={{ to: '/work', label: 'All projects' }}
          />
          <div className="pgrid">
            {featured.map((m, i) => (
              <ProjectCard key={m.slug} m={m} i={i} />
            ))}
          </div>
        </section>

        {/* ---------------- Research ---------------- */}
        <section className="section" aria-label="Research">
          <SectionHead
            title="Research"
            sub="Two papers presented at conferences, one in preparation."
            more={{ to: '/research', label: 'All research' }}
          />
          <div className="plist">
            {papers.map((p, i) => (
              <PaperRow key={p.slug} p={p} i={i} />
            ))}
          </div>
        </section>

        {/* ---------------- About teaser ---------------- */}
        <section className="section about-teaser" aria-label="About">
          <Reveal className="about-card">
            <img src={person.avatar} alt={person.name} width={120} height={120} loading="lazy" />
            <div>
              <h2>About me</h2>
              <p>{person.about[0]}</p>
              <div className="btn-row">
                <Link to="/about" className="btn">More about me <Arrow dir="e" /></Link>
                <Link to="/contact" className="btn ghost">Get in touch <Arrow dir="e" /></Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ---------------- Contact band ---------------- */}
        <section className="section cta-band" aria-label="Contact">
          <Reveal>
            <p className="eyebrow mono">Hiring for an AI, ML or Forward Deployed Engineer intern?</p>
            <h2 className="display">Let's talk.</h2>
            <div className="btn-row">
              <Ext href={`mailto:${person.email}`} className="btn primary">{person.email} <Arrow /></Ext>
              <Ext href={person.linkedin} className="btn">LinkedIn <Arrow /></Ext>
              <Ext href={person.github} className="btn">GitHub <Arrow /></Ext>
            </div>
          </Reveal>
        </section>
      </div>
      <Footer />
    </main>
  )
}
