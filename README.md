# Shriyansh Bansal: Portfolio

Personal portfolio for an AI/ML Engineer and Data Analyst. Built with Next.js 16 (App Router),
React 19, TypeScript, Tailwind CSS v4, Motion, GSAP + ScrollTrigger, Lenis, Three.js and Recharts.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all routes prerender as static HTML)
npm start
npm run lint && npm run typecheck
```

## Before you deploy: optional settings

Your GitHub and LinkedIn links are already set in `src/content/profile.ts`.

| What | Where |
|---|---|
| Per-project repo links (optional) | `src/content/projects.ts` → `links.repo` (the Cold Chain copilot links to its repo; other personal projects point to your GitHub profile) |
| Live demo links (optional) | `src/content/projects.ts` → `links.demo` (a "Live demo" button appears automatically) |
| NPTEL certificate URL (optional) | `src/content/education.ts` → `certifications[0].url` |
| Site URL | `NEXT_PUBLIC_SITE_URL` env var (canonical URLs, Open Graph, sitemap) |
| Contact form backend (optional) | `NEXT_PUBLIC_FORM_ENDPOINT` env var, e.g. a Formspree endpoint. Without it the form opens the visitor's email app (mailto). |

Copy `.env.example` to `.env.local` for local values. On Vercel, set them under Project → Settings → Environment Variables.

### Resume PDFs

`public/resume/` holds two PDFs generated from your resume text by `node scripts/build-resumes.mjs`
(headless Chrome/Edge). To use your original files instead, overwrite them with the same file names:

- `Shriyansh-Bansal-AI-ML-Engineer-Resume.pdf` (the hero "Download My Resume" button)
- `Shriyansh-Bansal-Data-Analyst-Resume.pdf`

The generated PDFs already link to your LinkedIn and GitHub (`LINKS` in `scripts/build-resumes.mjs`).

## Where content lives

Everything you'd edit is in `src/content/`, typed and separate from the components:

- `profile.ts`: name, links, intro, verified impact metrics, About story, principles
- `projects.ts`: the 10 case studies (problem, solution, architecture stages, data flow, results)
- `skills.ts`: skills grouped by domain, each mapped to the projects where it was used
- `experience.ts`, `education.ts`

Content rule used throughout: only facts from the resumes. No invented metrics, titles or employers.
The analytics dashboards run on clearly labeled synthetic sample data
(`src/components/analytics/sample-data.ts`), and the AI Lab labels each demo as live, simulation or illustrative.

## Architecture notes

- **Case studies** use an intercepting route (`src/app/@modal/(.)projects/[slug]`): clicking a card opens
  the study as a modal over the homepage (closing restores your scroll position), while a direct visit or
  refresh renders the standalone, SEO-indexable page at `/projects/[slug]`.
- **Hero 3D**: plain Three.js (`src/components/hero/neural-globe.ts`) with custom point shaders, timed by
  `THREE.Timer`, so there's no deprecated `THREE.Clock` warning. It loads lazily after first paint,
  pauses when off-screen or when the tab is hidden, uses fewer nodes on mobile and renders a static
  frame for reduced-motion users.
- **AI Lab neural network**: a dependency-free TypeScript MLP (`src/components/lab/mlp.ts`) that really
  trains in the browser.
- **Charts**: validated with a colour-blind-safety palette checker against the dark chart surface. Each dashboard
  has a table view.
- **Motion & accessibility**: `prefers-reduced-motion` turns off the loader, smooth scrolling, custom cursor,
  transforms and 3D animation. The custom cursor only appears on precise pointers. Skip link, focus styles,
  focus-trapped modal, keyboard-operable controls.
- **GSAP + ScrollTrigger** drive the scroll-scrubbed moments (the manifesto lighting up word by word,
  the experience timeline filling). Lenis runs on GSAP's ticker with `ScrollTrigger.update` on every
  scroll, so smooth scrolling and every trigger move in the same frame. Motion handles the rest
  (reveals, layout and spring interactions).

## Security

See [SECURITY.md](SECURITY.md): security headers and CSP, form hardening, exposed-file checks and
dependency status.

## Deploy

Push to GitHub and import the repo in Vercel (zero config), then set `NEXT_PUBLIC_SITE_URL`.
