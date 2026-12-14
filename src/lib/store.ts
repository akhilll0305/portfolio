import { create } from 'zustand'

/**
 * React state that changes rarely (loader, sound, menu, quality).
 * Per-frame values (scroll, warp, pointer) live in `journey`, a plain
 * mutable object, so 60fps updates never trigger React renders.
 */
type UIState = {
  sceneReady: boolean
  /** 0..1 texture loading progress, reported by the 3D chunk */
  progress: number
  sound: boolean
  menuOpen: boolean
  quality: 'high' | 'low'
  setSceneReady: () => void
  setProgress: (p: number) => void
  setSound: (on: boolean) => void
  setMenu: (open: boolean) => void
  setQuality: (q: 'high' | 'low') => void
}

export const useUI = create<UIState>((set) => ({
  sceneReady: false,
  progress: 0,
  sound: false,
  menuOpen: false,
  quality: 'high',
  setSceneReady: () => set({ sceneReady: true }),
  setProgress: (p) => set({ progress: p }),
  setSound: (on) => set({ sound: on }),
  setMenu: (open) => set({ menuOpen: open }),
  setQuality: (q) => set({ quality: q }),
}))

export const journey = {
  /** 0..1 scroll progress of the current page */
  scroll: 0,
  /** 0..1, set by the warp transition */
  warp: 0,
  /** normalised pointer, -1..1 */
  pointer: { x: 0, y: 0 },
}

/** Which celestial scene a route shows. Kept three.js-free so pages can import it. */
export type SceneKey = 'earth' | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'deep'

export function sceneFor(pathname: string): { key: SceneKey; variant: number } {
  const [, a = '', b = ''] = pathname.split('/')
  const variantOf = (list: string[]) => Math.max(0, list.indexOf(b)) + 1
  if (a === '') return { key: 'earth', variant: 0 }
  if (a === 'work') return { key: 'moon', variant: b ? variantOf(['zeroguess', 'prove-it', 'liver-buddy', 'docusense', 'lumen', 'studyai']) : 0 }
  if (a === 'research') return { key: 'mars', variant: b ? variantOf(['causalline', 'traffic-rl', 'floor-plan']) : 0 }
  if (a === 'about') return { key: 'jupiter', variant: 0 }
  if (a === 'contact') return { key: 'saturn', variant: 0 }
  return { key: 'deep', variant: 0 }
}

export const isTouch = typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches
export const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isSmallScreen = () => typeof window !== 'undefined' && window.innerWidth < 820
