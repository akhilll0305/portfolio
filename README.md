# Akhil Reddy · portfolio

A multi-page portfolio set against photoreal space (real planet imagery, a NASA Hubble model). React + Vite + Three.js (React Three Fiber), GSAP, Lenis, Matter.js.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ locally
```

## Deploy on Vercel

`vercel.json` is already set up (Vite preset, SPA rewrites so `/work/...` and `/research/...` links work on refresh, long-term caching for hashed assets).

**Option A: GitHub import (recommended)**
1. Push this folder to a GitHub repo.
2. vercel.com → Add New → Project → import the repo.
3. Leave the defaults (Framework: Vite, Build: `npm run build`, Output: `dist`) → Deploy.

**Option B: CLI**
```bash
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production
```

After the first deploy, you can make `og:image` in `index.html` an absolute URL on your domain for the best link previews.

## Editing content

All text, links, stats and project images live in `src/data/content.ts`. Screenshots are in `public/media/<project>/` (WebP). The resume is `public/resume/Akhil-Reddy-AI-Engineer.pdf`.

## Where things are

| Path | What |
| --- | --- |
| `src/pages/Home.tsx` | Home: intro, selected projects, research, about, contact |
| `src/pages/Pages.tsx` | Work, Research, About, Contact pages |
| `src/pages/Files.tsx` | Project case studies, paper pages, 404 |
| `src/scene/` | 3D: one celestial body per page (`layout.ts` sets which and the camera framing), Earth/atmosphere shaders, Hubble |
| `src/components/Chrome.tsx` | Loader, top nav, pull-tab menu, warp transition, cursor |
| `src/components/Footer.tsx` | Footer with draggable real-planet physics |

Page → scene: Home = Earth at night with Hubble, Work = Moon, Research = Mars, About = Jupiter, Contact = Saturn, 404 = the Sun.

## Performance notes

- three.js loads in its own chunk; text paints first.
- Each page only downloads its own planet texture (Home about 2 MB on desktop, about 0.7 MB on phones, which get smaller `-sm` textures). Other pages' textures are prefetched when the browser is idle, so later page changes are instant.
- Pixel ratio drops automatically on slow GPUs; post-processing is off on phones and in low-quality mode.
- `prefers-reduced-motion` turns off the fly-in, warp streaks and smooth scrolling.

## Credits

- Planet and Milky Way textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0 (credited in the footer).
- Hubble Space Telescope model: [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources), public domain.
