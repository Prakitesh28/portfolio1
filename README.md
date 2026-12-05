# Prakitesh Bakshi — Portfolio ("The Cover Story")

**Live Site:** [https://portfolio1-delta-eosin.vercel.app](https://portfolio1-delta-eosin.vercel.app) · **CV:** [Download PDF](https://portfolio1-delta-eosin.vercel.app/cv.pdf)

![Prakitesh Bakshi — The Cover Story](docs/preview.webp)

An editorial magazine portfolio for **Prakitesh Bakshi** (`B.Tech CSBS @ IEM Kolkata '28 · Full-Stack & Applied AI/ML Builder`), designed around a cohesive 4-screen magazine issue (**Cover → Work → Profile Bento → Contact**) built with Next.js App Router, TypeScript, Tailwind CSS v4, GSAP, Lenis, `cmdk`, and live GitHub telemetry.

---

## Architecture (4 Screens, 3 Fonts, 8px Grid)

1. **01 · Cover (`100svh`):** Giant `PRAKITESH` masthead over Kit Red (`#C8161D`) / Away Blue (`#1B3A9E`), layered portrait cutout + duotone accent, cover headline, `"I BUILD BY DOING."` pull quote, `"NOW BUILDING!"` live GitHub box, rotating seal, and bottom ticker strip.
2. **02 · Work (`#work`):** Horizontal pinned scroll on desktop (`>= 1024px`) of 6 uniform-size mini magazine covers opening full `/projects/[slug]` case studies with View Transitions.
3. **03 · Profile Bento (`#about`):** Unified 12-column bento grid combining 2 concise Interview Q&As, grouped Squad Stack skills, Education & LinkedIn Certifications, Top Languages bar, Latest Commit, and 52-week GitHub Contribution Heatmap.
4. **04 · Contact & Back Cover (`#contact`):** Copyable email (`prakiteshbakshi28@gmail.com`), GitHub, LinkedIn, A4 `public/cv.pdf` download, `/api/contact` form, and back-cover barcode footer.

- **Design System:** `1200px` max container, `8px` spacing base, sharp `0–4px` corners with `2px` borders, **3 fonts only** (`Anton`, `Inter`, `JetBrains Mono`), `cubic-bezier(0.22, 1, 0.36, 1)` motion (`0.4s` / `0.8s`), `Ctrl/Cmd+K` Command Palette, `P` one-page print stylesheet, and full `prefers-reduced-motion` support.

---

## Quick Start

### Prerequisites
- Node.js `>= 20` and `npm`
- Optional: Python 3.11+ (`tools/.venv`) with Real-ESRGAN + `rembg` if running `tools/enhance_portrait.py` from `assets/original/`
- Optional: Local Google Chrome (`scripts/build-cv.mjs`) if regenerating `public/cv.pdf`

### Install & Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
node --test tests/unit/data-integrity.test.mjs tests/unit/api-and-routes.test.mjs
```

---

## Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local` (never commit `.env*` files):

```env
# Optional GitHub Personal Access Token (read-only public_repo / read:user)
# Enables GraphQL pinned repositories lookup and avoids 60 req/hr unauthenticated rate limits.
GITHUB_TOKEN=

# Canonical production URL (used for metadataBase, SEO, sitemap, robots, and cover barcode)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional email delivery for POST /api/contact (if omitted, returns a prefilled mailto fallback)
RESEND_API_KEY=

# Optional webhook URL for POST /api/contact
CONTACT_WEBHOOK_URL=
```

---

## Refreshing GitHub Snapshot & Resume PDF

1. **Refresh cached GitHub fallback (`data/github.snapshot.json`):**
   ```bash
   npm run sync:github
   ```
   - Fetches public user metadata, non-fork repos, languages, README excerpts, latest commits, and the 371-day contribution heatmap.
   - At runtime, `src/lib/github.ts` uses 1-hour ISR (`revalidate = 3600`) with resilient fallback to `data/github.snapshot.json`.

2. **Regenerate downloadable 1-page CV (`public/cv.pdf`):**
   ```bash
   npm run build:cv
   ```
   - Compiles public facts from `data/profile.json` and `data/editorial.json` into a clean A4 PDF via headless Chrome (with no phone number or street address).

---

## Editing Profile & Projects (`data/`)

- **Profile, education, certifications, interview & skills:** `data/profile.json` (validated against `data/profile.schema.json`).
- **Cover copy & featured project case studies:** `data/editorial.json`.

To add or edit a project:
1. Update an entry in `data/editorial.json` under `projects` (`slug`, `repoName`, `issueNumber`, `displayTitle`, `coverLine`, `deck`, `liveUrl`, `repoUrl`, `stack`, `problem`, `whatIBuilt`, `whatILearned`, `verifiedSource`).
2. Run `npx tsc --noEmit` and `npm run build` to statically generate `/projects/[slug]` and update `/sitemap.xml`.

---

## Deploying to Vercel

**Production URL:** [https://portfolio1-delta-eosin.vercel.app](https://portfolio1-delta-eosin.vercel.app)

1. Import `https://github.com/Prakitesh28/portfolio1` in Vercel (**Add New → Project**, Framework Preset: **Next.js**).
2. Add environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SITE_URL` = `https://portfolio1-delta-eosin.vercel.app` (or your custom domain)
   - `GITHUB_TOKEN` = read-only GitHub token (recommended for reliable ISR + GraphQL pinned repos)
   - Optional: `RESEND_API_KEY` or `CONTACT_WEBHOOK_URL` for direct email/webhook delivery from `/api/contact`
3. Deploy (subsequent pushes to `main` redeploy automatically).
