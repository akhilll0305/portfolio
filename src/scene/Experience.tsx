import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, useGLTF, useProgress, useTexture } from '@react-three/drei'
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { Earth, Hubble, Jupiter, Mars, Moon, Saturn, Sun } from './bodies'
import { SCENES, poseFor, texturesFor } from './layout'
import { journey, useUI, isTouch, prefersReducedMotion, type SceneKey } from '../lib/store'

const CA_OFFSET = new THREE.Vector2(0.0011, 0.0007)

const ALL: SceneKey[] = ['earth', 'moon', 'mars', 'jupiter', 'saturn', 'deep']

/* ------------------------------------------------------------------ */
/* Milky Way background (real photo mosaic, dimmed like a long lens)   */
/* ------------------------------------------------------------------ */

function Sky({ sceneKey, small }: { sceneKey: SceneKey; small: boolean }) {
  const tex = useTexture(small ? '/tex/milkyway-sm.webp' : '/tex/milkyway.webp')
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.mapping = THREE.EquirectangularReflectionMapping
    scene.background = tex
    scene.backgroundIntensity = 0.42
    return () => {
      scene.background = null
    }
  }, [tex, scene])
  useEffect(() => {
    scene.backgroundRotation.set(0.35, SCENES[sceneKey].sky, 0.5)
  }, [sceneKey, scene])
  return null
}

/* ------------------------------------------------------------------ */
/* Sunlight: one directional light, aimed per scene                    */
/* ------------------------------------------------------------------ */

function Light({ sceneKey }: { sceneKey: SceneKey }) {
  const light = useRef<THREE.DirectionalLight>(null)
  useEffect(() => {
    const s = SCENES[sceneKey]
    light.current?.position.copy(s.sun).multiplyScalar(100)
  }, [sceneKey])
  return (
    <>
      <directionalLight ref={light} intensity={3.2} color="#fff4e6" />
      <ambientLight intensity={0.035} color="#9fb4ff" />
      {/* earthshine: faint blue fill from below, so spacecraft never go fully black */}
      {sceneKey === 'earth' && <hemisphereLight intensity={0.25} color="#0a0c12" groundColor="#3a5f9a" />}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */

function CameraRig({ sceneKey, variant, narrow }: { sceneKey: SceneKey; variant: number; narrow: boolean }) {
  const { camera } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const curLook = useMemo(() => new THREE.Vector3(), [])
  const last = useRef<SceneKey | null>(null)
  const scroll = useRef(0)

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    scroll.current += (journey.scroll - scroll.current) * (1 - Math.exp(-4 * d))
    poseFor(sceneKey, variant, narrow, scroll.current, pos, look)

    if (last.current !== sceneKey) {
      // arrive: start further out along the view line and glide in
      const from = pos.clone().sub(look).multiplyScalar(prefersReducedMotion ? 1 : 1.55).add(look)
      cam.position.copy(from)
      curLook.copy(look)
      last.current = sceneKey
    }

    // gentle hand-held drift + pointer parallax, scaled to the body
    const r = SCENES[sceneKey].radius
    const t = state.clock.elapsedTime
    const drift = prefersReducedMotion ? 0 : 1
    const px = isTouch ? 0 : journey.pointer.x
    const py = isTouch ? 0 : journey.pointer.y
    pos.x += (px * 0.03 + Math.sin(t * 0.13) * 0.01 * drift) * r
    pos.y += (py * 0.02 + Math.cos(t * 0.11) * 0.008 * drift) * r

    const k = 1 - Math.exp(-(journey.warp > 0.05 ? 3.5 : 1.6) * d)
    cam.position.lerp(pos, k)
    curLook.lerp(look, 1 - Math.exp(-2.4 * d))
    cam.lookAt(curLook)

    const fov = (narrow ? 50 : 38) + journey.warp * 22
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
  })
  return null
}

/* ------------------------------------------------------------------ */
/* Scene contents                                                      */
/* ------------------------------------------------------------------ */

function Body({ sceneKey, small, narrow }: { sceneKey: SceneKey; small: boolean; narrow: boolean }) {
  switch (sceneKey) {
    case 'earth':
      return (
        <>
          <Earth small={small} />
          <Suspense fallback={null}>
            <Hubble narrow={narrow} />
          </Suspense>
        </>
      )
    case 'moon':
      return <Moon small={small} />
    case 'mars':
      return <Mars small={small} />
    case 'jupiter':
      return <Jupiter small={small} />
    case 'saturn':
      return <Saturn />
    case 'deep':
      return <Sun />
  }
}

/** Reports loading progress and marks the scene ready once the first body has rendered. */
function Progress() {
  const { progress } = useProgress()
  const setProgress = useUI((s) => s.setProgress)
  useEffect(() => setProgress(progress / 100), [progress, setProgress])
  return null
}

function ReadySignal() {
  const setReady = useUI((s) => s.setSceneReady)
  const frames = useRef(0)
  useFrame(() => {
    if (frames.current++ === 3) setReady()
  })
  return null
}

/** After the first scene is up, quietly fetch the other pages' textures so warps land instantly. */
function Preload({ small }: { small: boolean }) {
  useEffect(() => {
    const idle = (cb: () => void) =>
      'requestIdleCallback' in window ? (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(cb) : setTimeout(cb, 1500)
    const id = setTimeout(() => {
      idle(() => {
        ALL.forEach((k) => texturesFor(k, small).forEach((u) => useTexture.preload(u)))
        useGLTF.preload('/models/hubble.glb', '/draco/')
      })
    }, 2500)
    return () => clearTimeout(id)
  }, [small])
  return null
}

/* ------------------------------------------------------------------ */
/* Canvas                                                              */
/* ------------------------------------------------------------------ */

export default function Experience({ sceneKey, variant }: { sceneKey: SceneKey; variant: number }) {
  const quality = useUI((s) => s.quality)
  const setQuality = useUI((s) => s.setQuality)
  const [narrow, setNarrow] = useState(() => window.innerWidth < 820)
  const small = narrow || isTouch
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, isTouch ? 1.5 : 1.75))
  const low = quality === 'low'

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 820)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 38, near: 0.05, far: 4000, position: [0, 0, 40] }}
      gl={{ antialias: !low, powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        gl.setClearColor('#010103')
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr((d) => Math.max(1, d - 0.35))
          setQuality('low')
        }}
      />
      <Progress />
      <Light sceneKey={sceneKey} />
      <CameraRig sceneKey={sceneKey} variant={variant} narrow={narrow} />
      <Suspense fallback={null}>
        <Sky sceneKey={sceneKey} small={small} />
      </Suspense>
      <Suspense fallback={null}>
        <Body key={sceneKey} sceneKey={sceneKey} small={small} narrow={narrow} />
        <ReadySignal />
        <Preload small={small} />
      </Suspense>
      {!low && !isTouch && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.82} luminanceSmoothing={0.2} />
          {/* faint lens fringing, only toward the frame edges like a real telephoto */}
          <ChromaticAberration offset={CA_OFFSET} radialModulation modulationOffset={0.35} />
          <Noise opacity={0.028} premultiply />
          <Vignette eskil={false} offset={0.22} darkness={0.72} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
