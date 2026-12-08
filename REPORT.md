# Portfolio Rebuild Report

## Summary of Changes
- **Safety Backup**: Pulled `main`, created tag `backup-before-rebuild`, and pushed the tag to `origin`.
- **Full Wipe & Rebuild**: Deleted all of `src/` and unused dependencies (`@radix-ui/react-dialog`, `cmdk`, `gsap`, `lenis`, `lucide-react`) and built a fresh Next.js 16 App Router application from scratch while preserving `data/`, `public/`, Git, and Vercel configuration.
- **Design System & Typography**:
  - Colors: `#FEF8F7` background, `#2D1B19` text and 1px borders, `#3300FF` monitor screen, `#FBEBFD` floating labels. Light mode only, flat, zero gradients/glass/glow.
  - Fonts: Self-hosted `Instrument Serif` (lowercase display headings) and `Figtree` (body/UI) via `next/font/local` (`src/app/fonts/`).
- **Page & Content**:
  - Top bar: `PRAKITESH BAKSHI | THINGS I BUILD | RESUME` (`/cv.pdf`).
  - Hero (`prakitesh bakshi`): one-line intro, GitHub pill, highest-resolution color portrait (`public/portrait/me-2400.webp`) on `#3300FF`, draggable `#FBEBFD` `*` labels.
  - Projects (in order): `deepfake detector` (live URL + live screenshot `public/projects/deepfake-detector.png` with hover/focus vertical scroll), `insta growth kit`, `farmledger`, `netflix clustering`, `mamaearth pipeline`, and `apex` (marked `in progress`).
  - Compact post-project sections: `about` (including `Kolkata, West Bengal`), `experience` (GSSoC + JPMorgan Chase labeled `virtual job simulation`), `education`, `skills` (4 comma-separated lines), `certificates` (with `certificate awaited` for Data Analytics with AI and Generative AI, Deloitte & JPMorgan Chase labeled `virtual job simulation`), and `contact` (email, GitHub, LinkedIn, LeetCode, resume).
  - `/projects/[slug]` redirects to `/#<slug>`.
  - Updated `layout.tsx`, `opengraph-image.tsx`, `icon.svg`, `robots.ts`, and `sitemap.ts` with zero `"Cover Story"`, `"Issue"`, `"Neev Labs"`, or phone number text.

## Decisions Made
1. **Self-hosted `.woff2` fonts (`next/font/local`)**: `next/font/google` could not reach `fonts.googleapis.com` in this build environment, so `InstrumentSerif-Regular.woff2` and `Figtree-Variable.woff2` were downloaded into `src/app/fonts/` for deterministic offline/CI builds.
2. **Screenshots for Projects 2–6**: Only `deepfake detector` had a live URL (`https://deepfake-detection2-indol.vercel.app`, HTTP 200). Projects 2–6 (`insta growth kit`, `farmledger`, `netflix clustering`, `mamaearth pipeline`, `apex`) had `liveUrl: null`, so each renders its project name on the `#3300FF` monitor screen.
3. **Link Verification**: All project live/repo URLs and GitHub profile URL returned HTTP 200. LinkedIn (405) and LeetCode (403) blocked automated `HEAD` requests but remain valid profile URLs from `data/profile.json`.
4. **Certificates**: Omitted `Insta Growth Kit` from certificates (shown as Project 2), replaced `"LinkedIn Profile"` with `"Google"` from `public/cv.pdf` for `Introduction to AI`, and labeled both JPMorgan Chase and Deloitte as `virtual job simulation`.

## Verification Results
- **`npm run lint`**: Passed (`0` errors, `0` warnings).
- **`npm run build`**: Passed cleanly.
- **Lighthouse (production `next start`)**: **Performance 100**, **Accessibility 100**.
- **Responsive & Accessibility Checks**:
  - `1440px`, `768px`, `390px`, `360px`: `scrollWidth === innerWidth` (no horizontal overflow).
  - Pink `#FBEBFD` labels float and drag on desktop and stack cleanly below the monitor on mobile.
  - `0` missing `alt` attributes; visible keyboard focus outlines; `prefers-reduced-motion` respected.
- **Screenshots Captured**:
  - `rebuild-1440.png` (1440px full page)
  - `rebuild-768.png` (768px full page)
  - `rebuild-390.png` (390px full page)
  - `live-1440.png` (live production URL above-the-fold)

## Live Deployment Status
- **GitHub `main`**: Pushed (`c0fd117`).
- **Vercel Production**: Deployed (`dpl_2xq5vf4BGrAoGj6QLTXa9m2eAqwp`, `READY`).
- **Live URL**: `https://portfolio1-delta-eosin.vercel.app` — verified HTTP `200`, `rgb(254, 248, 247)` background, `h1` `"prakitesh bakshi"`, `13` sections, and `0` banned strings.

## Unfinished Items
- None.
