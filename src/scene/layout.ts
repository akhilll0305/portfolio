import * as THREE from 'three'
import type { SceneKey } from '../lib/store'

/**
 * Each page has its own celestial body, parked far from the others.
 * The warp transition hides the jump between them.
 *
 * Camera poses are written relative to the body (in body radii) so the
 * composition holds whatever the radius: the body sits right of the text
 * column on wide screens and low in the frame on phones.
 */

export type SceneDef = {
  center: THREE.Vector3
  radius: number
  /** direction the sunlight comes FROM (world space) */
  sun: THREE.Vector3
  /** camera offset from centre, in radii */
  cam: [number, number, number]
  /** look-at offset from centre, in radii */
  look: [number, number, number]
  camNarrow: [number, number, number]
  lookNarrow: [number, number, number]
  /** Milky Way rotation (radians around Y) */
  sky: number
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const dir = (x: number, y: number, z: number) => v(x, y, z).normalize()

export const SCENES: Record<SceneKey, SceneDef> = {
  // Earth from low orbit: day side on the right, city lights on the night side
  earth: {
    center: v(0, 0, 0),
    radius: 10,
    sun: dir(1, 0.28, -0.32),
    cam: [0.15, 0.32, 1.95],
    look: [-0.95, 0.6, 0],
    camNarrow: [0, 0.2, 2.5],
    lookNarrow: [0, 0.78, 0],
    sky: 0.4,
  },
  moon: {
    center: v(5000, 0, 0),
    radius: 6,
    sun: dir(1, 0.25, 0.45),
    cam: [0, 0.08, 3.1],
    look: [-1.15, 0.05, 0],
    camNarrow: [0, 0, 4.4],
    lookNarrow: [0, 1.15, 0],
    sky: 1.6,
  },
  mars: {
    center: v(10000, 0, 0),
    radius: 7,
    sun: dir(1, 0.3, 0.5),
    cam: [0, 0.12, 3.1],
    look: [-1.1, 0.05, 0],
    camNarrow: [0, 0, 4.4],
    lookNarrow: [0, 1.15, 0],
    sky: 2.6,
  },
  jupiter: {
    center: v(15000, 0, 0),
    radius: 30,
    sun: dir(1, 0.18, 0.35),
    cam: [0, 0.05, 3.2],
    look: [-1.15, 0.05, 0],
    camNarrow: [0, 0, 4.6],
    lookNarrow: [0, 1.2, 0],
    sky: 3.5,
  },
  saturn: {
    center: v(20000, 0, 0),
    radius: 20,
    sun: dir(1, 0.35, 0.3),
    cam: [0, 0.42, 6.2],
    look: [-2.2, 0.05, 0],
    camNarrow: [0, 0.6, 7.4],
    lookNarrow: [0, 1.6, 0],
    sky: 4.4,
  },
  // 404: far from everything, a distant Sun
  deep: {
    center: v(25000, 0, 0),
    radius: 4,
    sun: dir(1, 0.2, -1),
    cam: [0, 0, 0],
    look: [0, 0, -1],
    camNarrow: [0, 0, 0],
    lookNarrow: [0, 0, -1],
    sky: 5.2,
  },
}

const Y = new THREE.Vector3(0, 1, 0)

/**
 * Camera pose for a scene. `variant` swings the camera around the body for
 * detail pages; `scroll` (0..1) slowly pulls back and lifts as the page scrolls.
 */
export function poseFor(key: SceneKey, variant: number, narrow: boolean, scroll: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const s = SCENES[key]
  const r = s.radius
  const c = narrow ? s.camNarrow : s.cam
  const l = narrow ? s.lookNarrow : s.look
  if (key === 'deep') {
    outPos.copy(s.center)
    outLook.set(s.center.x, s.center.y, s.center.z - 100)
    return
  }
  outPos.set(c[0], c[1], c[2])
  if (variant > 0) {
    // swing around the body so each detail page gets its own view
    const a = (variant % 2 ? 1 : -1) * (0.2 + 0.14 * Math.floor((variant - 1) / 2))
    outPos.applyAxisAngle(Y, a).multiplyScalar(0.92)
  }
  const pull = 1 + scroll * 0.35
  outPos.multiplyScalar(r * pull).add(s.center)
  outPos.y += r * scroll * 0.25
  outLook.set(l[0], l[1] + scroll * 0.35, l[2]).multiplyScalar(r).add(s.center)
}

/** Texture files each scene needs; `-sm` variants on phones and slow GPUs. */
export function texturesFor(key: SceneKey, small: boolean): string[] {
  const t = (n: string, hasSmall = true) => `/tex/${n}${small && hasSmall ? '-sm' : ''}.webp`
  switch (key) {
    case 'earth':
      return [t('earth-day'), t('earth-night'), t('earth-clouds'), t('earth-spec', false)]
    case 'moon':
      return [t('moon')]
    case 'mars':
      return [t('mars')]
    case 'jupiter':
      return [t('jupiter')]
    case 'saturn':
      return [t('saturn', false), '/tex/saturn-ring.png']
    case 'deep':
      return [t('sun', false)]
  }
}
