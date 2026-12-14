import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { atmoFrag, atmoVert, cloudFrag, earthFrag, earthVert, glowFrag, glowVert, sunFrag, sunVert } from './shaders'
import { SCENES, texturesFor } from './layout'
import { journey } from '../lib/store'

const srgb = (t: THREE.Texture) => {
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const linear = (t: THREE.Texture) => {
  t.colorSpace = THREE.NoColorSpace
  t.anisotropy = 8
  return t
}

function Atmosphere({ center, radius, sun, color, warm, power = 3.2, strength = 1.4, scale = 1.04 }: {
  center: THREE.Vector3
  radius: number
  sun: THREE.Vector3
  color: string
  warm: string
  power?: number
  strength?: number
  scale?: number
}) {
  const uniforms = useMemo(
    () => ({
      uSun: { value: sun },
      uColor: { value: new THREE.Color(color) },
      uWarm: { value: new THREE.Color(warm) },
      uPower: { value: power },
      uStrength: { value: strength },
      uCenter: { value: center },
      uR: { value: radius },
      uThick: { value: scale - 1 },
    }),
    [center, radius, scale, sun, color, warm, power, strength],
  )
  return (
    <mesh scale={radius * scale} position={[0, 0, 0]}>
      <sphereGeometry args={[1, 96, 96]} />
      <shaderMaterial
        vertexShader={atmoVert}
        fragmentShader={atmoFrag}
        uniforms={uniforms}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

/* ------------------------------------------------------------------ */
/* Earth                                                               */
/* ------------------------------------------------------------------ */

export function Earth({ small }: { small: boolean }) {
  const s = SCENES.earth
  const [day, night, clouds, spec] = useTexture(texturesFor('earth', small))
  useMemo(() => {
    srgb(day)
    srgb(night)
    linear(clouds)
    linear(spec)
  }, [day, night, clouds, spec])
  const spin = useRef<THREE.Group>(null)
  const uniforms = useMemo(
    () => ({ uDay: { value: day }, uNight: { value: night }, uClouds: { value: clouds }, uSpec: { value: spec }, uSun: { value: s.sun }, uCloudShift: { value: 0 } }),
    [day, night, clouds, spec, s.sun],
  )
  const cloudUniforms = useMemo(() => ({ uClouds: { value: clouds }, uSun: { value: s.sun }, uCloudShift: { value: 0 } }), [clouds, s.sun])

  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.006
    const shift = (uniforms.uCloudShift.value + dt * 0.0009) % 1
    uniforms.uCloudShift.value = shift
    cloudUniforms.uCloudShift.value = shift
  })

  return (
    <group position={s.center}>
      {/* axial tilt, and a start longitude that puts India on the visible limb */}
      <group rotation={[0.2, 0, 0.41]}>
        <group ref={spin} rotation={[0, -2.15, 0]}>
          <mesh scale={s.radius}>
            <sphereGeometry args={[1, 160, 160]} />
            <shaderMaterial vertexShader={earthVert} fragmentShader={earthFrag} uniforms={uniforms} />
          </mesh>
          <mesh scale={s.radius * 1.006}>
            <sphereGeometry args={[1, 128, 128]} />
            <shaderMaterial vertexShader={earthVert} fragmentShader={cloudFrag} uniforms={cloudUniforms} transparent depthWrite={false} />
          </mesh>
        </group>
      </group>
      <Atmosphere center={s.center} radius={s.radius} sun={s.sun} color="#5a95ff" warm="#ff8a4a" power={2.4} strength={1.15} scale={1.028} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Rocky and gas bodies: standard PBR material with the real map       */
/* ------------------------------------------------------------------ */

function TexturedBody({ sceneKey, small, bump = 0, spinSpeed = 0.004, tilt = 0, atmo }: {
  sceneKey: 'moon' | 'mars' | 'jupiter'
  small: boolean
  bump?: number
  spinSpeed?: number
  tilt?: number
  atmo?: { color: string; warm: string; strength: number; power: number; scale: number }
}) {
  const s = SCENES[sceneKey]
  const [map] = useTexture(texturesFor(sceneKey, small))
  useMemo(() => srgb(map), [map])
  const spin = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * spinSpeed
  })
  return (
    <group position={s.center} rotation={[0, 0, tilt]}>
      <mesh ref={spin} scale={s.radius} rotation={[0, -1.2, 0]}>
        <sphereGeometry args={[1, 160, 160]} />
        <meshStandardMaterial map={map} bumpMap={bump ? map : null} bumpScale={bump} roughness={1} metalness={0} />
      </mesh>
      {atmo && <Atmosphere center={s.center} radius={s.radius} sun={s.sun} {...atmo} />}
    </group>
  )
}

export const Moon = ({ small }: { small: boolean }) => <TexturedBody sceneKey="moon" small={small} bump={1.6} spinSpeed={0.003} tilt={0.03} />

export const Mars = ({ small }: { small: boolean }) => (
  <TexturedBody
    sceneKey="mars"
    small={small}
    bump={1.1}
    spinSpeed={0.004}
    tilt={0.44}
    atmo={{ color: '#e8a27a', warm: '#c25a2c', strength: 0.55, power: 5, scale: 1.02 }}
  />
)

export const Jupiter = ({ small }: { small: boolean }) => (
  <TexturedBody
    sceneKey="jupiter"
    small={small}
    spinSpeed={0.012}
    tilt={0.05}
    atmo={{ color: '#e9d2b4', warm: '#a8643a', strength: 0.45, power: 5, scale: 1.015 }}
  />
)

/* ------------------------------------------------------------------ */
/* Saturn                                                              */
/* ------------------------------------------------------------------ */

export function Saturn() {
  const s = SCENES.saturn
  const [map, ringTex] = useTexture(texturesFor('saturn', false))
  useMemo(() => {
    srgb(map)
    srgb(ringTex)
  }, [map, ringTex])

  const ringGeo = useMemo(() => {
    const inner = 1.24
    const outer = 2.27
    const g = new THREE.RingGeometry(inner, outer, 256, 1)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    const p = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i)
      uv.setXY(i, (p.length() - inner) / (outer - inner), 0.5)
    }
    return g
  }, [])
  useEffect(() => () => ringGeo.dispose(), [ringGeo])

  const spin = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.01
  })

  return (
    <group position={s.center} rotation={[0.26, 0, 0.14]}>
      <mesh ref={spin} scale={s.radius} castShadow receiveShadow>
        <sphereGeometry args={[1, 160, 160]} />
        <meshStandardMaterial map={map} roughness={1} metalness={0} />
      </mesh>
      <mesh geometry={ringGeo} scale={s.radius} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial map={ringTex} emissiveMap={ringTex} emissive="#d9c8ad" emissiveIntensity={0.22} alphaTest={0.08} side={THREE.DoubleSide} roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Sun (404)                                                           */
/* ------------------------------------------------------------------ */

export function Sun() {
  const s = SCENES.deep
  const [map] = useTexture(texturesFor('deep', false))
  useMemo(() => srgb(map), [map])
  const uniforms = useMemo(() => ({ uMap: { value: map } }), [map])
  const glowU = useMemo(() => ({ uColor: { value: new THREE.Color(1.0, 0.62, 0.3) }, uStrength: { value: 1.6 } }), [])
  const spin = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.01
  })
  const pos: [number, number, number] = [s.center.x + 26, s.center.y + 9, s.center.z - 120]
  return (
    <group position={pos}>
      <mesh ref={spin} scale={s.radius}>
        <sphereGeometry args={[1, 96, 96]} />
        <shaderMaterial vertexShader={sunVert} fragmentShader={sunFrag} uniforms={uniforms} />
      </mesh>
      <mesh scale={s.radius * 9} renderOrder={-1}>
        <planeGeometry />
        <shaderMaterial vertexShader={glowVert} fragmentShader={glowFrag} uniforms={glowU} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Hubble Space Telescope (NASA model, public domain)                  */
/* ------------------------------------------------------------------ */

export function Hubble({ narrow }: { narrow: boolean }) {
  const { scene } = useGLTF('/models/hubble.glb', '/draco/')
  const model = useMemo(() => {
    const m = scene.clone(true)
    const box = new THREE.Box3().setFromObject(m)
    const size = box.getSize(new THREE.Vector3()).length()
    const c = box.getCenter(new THREE.Vector3())
    m.position.sub(c)
    const wrap = new THREE.Group()
    wrap.add(m)
    wrap.scale.setScalar(1 / size)
    m.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((mat) => {
          const sm = mat as THREE.MeshStandardMaterial
          if ('roughness' in sm) {
            // no environment map out here: keep the metal mostly diffuse so sunlight reads on it
            sm.roughness = Math.max(0.45, Math.min(sm.roughness ?? 1, 0.8))
            sm.metalness = Math.min(sm.metalness ?? 0, 0.15)
          }
        })
      }
    })
    return wrap
  }, [scene])

  const g = useRef<THREE.Group>(null)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (!g.current) return
    g.current.rotation.set(0.35 + Math.sin(t * 0.07) * 0.08, -0.9 + t * 0.035, 0.25 + Math.sin(t * 0.05) * 0.05)
    g.current.position.y = baseY + Math.sin(t * 0.25) * 0.06
    g.current.position.x = baseX + journey.scroll * -0.8
  })

  // in orbit between the camera and the planet, upper right of the frame
  const r = SCENES.earth.radius
  const baseX = narrow ? 0.6 : -0.9
  const baseY = narrow ? r * 0.2 + 6.3 : r * 0.32 + 3.2
  const z = narrow ? r * 2.5 - 10 : r * 1.95 - 8.5
  return (
    <group ref={g} position={[baseX, baseY, z]} scale={narrow ? 1.2 : 1.45}>
      <primitive object={model} />
    </group>
  )
}

useGLTF.setDecoderPath?.('/draco/')
