import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import { MissionPage, NotFound, PaperPage } from './pages/Files'
import { AboutPage, ContactPage, ResearchPage, WorkPage } from './pages/Pages'
import { Cursor, Loader, Nav, PullTab, WarpOverlay } from './components/Chrome'
import { journey, sceneFor, useUI } from './lib/store'
import { onScroll } from './lib/nav'
import { installFx } from './lib/fx'

// The 3D world is a separate chunk so text paints before three.js arrives.
const Experience = lazy(() => import('./scene/Experience'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** If WebGL throws at runtime, keep the site usable with a static sky. */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? <div className="scene-fallback" /> : this.props.children
  }
}

export default function App() {
  const [webgl] = useState(hasWebGL)
  const setReady = useUI((s) => s.setSceneReady)

  const { pathname } = useLocation()
  const { key, variant } = sceneFor(pathname)

  useEffect(() => {
    if (!webgl) setReady()
  }, [webgl, setReady])

  // tilt, sheen, magnetic buttons, scroll progress
  useEffect(() => installFx(), [])

  // page scroll progress drives the camera's slow pull-back
  useEffect(() => {
    const update = (y: number) => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      journey.scroll = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
    }
    update(window.scrollY)
    return onScroll(update)
  }, [pathname])

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <div className="scene-wrap" aria-hidden="true">
        {webgl ? (
          <SceneBoundary onFail={setReady}>
            <Suspense fallback={<div className="scene-fallback" />}>
              <Experience sceneKey={key} variant={variant} />
            </Suspense>
          </SceneBoundary>
        ) : (
          <div className="scene-fallback" />
        )}
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/work/:slug" element={<MissionPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/research/:slug" element={<PaperPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Nav />
      <PullTab />
      <WarpOverlay />
      <Loader />
      <Cursor />
    </>
  )
}
