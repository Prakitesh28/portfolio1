# Portfolio Upgrade & Structure Report

## Summary of Changes
- **Hero & Structure**:
  - Updated Hero (`src/app/page.tsx`) to display name (`prakitesh bakshi`), role (`"Aspiring software and AI/ML engineer"`), graduation year (`B.Tech CSBS · IEM Kolkata · Class of 2028`), Resume (`/cv.pdf`), and Email (`prakiteshbakshi28@gmail.com`) in the first screen.
  - Featured **3 projects as full posters** (`deepfake detector`, `farmledger`, `insta growth kit`), each with a 5-part write-up (`Problem`, `My part`, `Key decision`, `Challenge`, `Result`) grounded strictly in `data/` and repo facts.
  - Moved `netflix clustering`, `mamaearth pipeline`, and `apex (in progress)` into a compact **More projects** list.
  - Updated sticky `TopBar` (`PRAKITESH BAKSHI | THINGS I BUILD | CONTACT | RESUME`) so Contact is reachable from every screen.
- **Four New Features + Custom 404**:
  1. **Job Match (`src/components/JobMatch.tsx`)**: Client-side keyword matching against `profile.skills` and project stacks/titles. No paid API, no stored text, no fake percentage score.
  2. **Demo Clips (`public/projects/deepfake-demo.webm`)**: Recorded a 15-second muted `.webm` screen recording of the live Deepfake Detector app (`https://deepfake-detection2-indol.vercel.app`), played on click inside the monitor (`"Play 15s demo clip"`). Skipped demo clips for `farmledger` and `insta growth kit` because neither has a live deployed URL (`liveUrl: null`).
  3. **Demo Status (`src/app/api/deepfake-status/route.ts`, `src/components/DemoStatus.tsx`)**: Checks Deepfake Detector availability and displays `"waking up, please wait"` if slow or `"backend awake"` when responsive.
  4. **Vercel Web Analytics (`src/app/layout.tsx`)**: Added `<Analytics />` from `@vercel/analytics/next` with no cookie popup tools or on-page visitor counter.
  5. **Custom 404 (`src/app/not-found.tsx`)**: Poster-styled 404 page matching the `#FEF8F7` / `#2D1B19` / `#3300FF` / `#FBEBFD` palette.
- **Mobile & Performance Optimizations**:
  - Switched Hero portrait to `me-1080.webp`, added `loading="lazy"` on below-the-fold project screenshots, hid blurred background blobs on mobile (`hidden md:block`), and scoped `backdrop-filter: blur(...)` to `@media (min-width: 768px)`.

## TODO (Team & Environment)
- **TODO (Deepfake Detector team split)**: `deepfake detector` was a team project of 5 under Prof. Dr. Subhadip Chanda. Document the exact individual responsibilities of the other 4 teammates (e.g., dataset curation, EfficientNetB0 training, MTCNN pipeline, Grad-CAM Space) if you want them itemized beyond your verified frontend/deployment work.
- **TODO (Automatic Email SMTP)**: `GMAIL_USER` and `GMAIL_APP_PASSWORD` are not configured in `.env.local` or Vercel yet, so a live test email could not be sent and `#contact` uses the `mailto:prakiteshbakshi28@gmail.com` fallback.

## Verification Results
- **`npm run lint`**: Passed (`0` errors, `0` warnings).
- **`npm run build`**: Passed cleanly.
- **Lighthouse (production `next start`)**: **Performance 97**, **Accessibility 100**.
- **Feature & Responsive Checks**:
  - `1440px`, `390px`, `360px`: `scrollWidth === innerWidth` (no horizontal overflow).
  - Job Match matched `Python`, `SQL`, `Next.js`, `FastAPI`, `SQLite` and corresponding projects.
  - Deepfake Detector 15s demo clip toggled `<video>` on click.
  - `/api/deepfake-status` returned `{"status":"awake","latencyMs":223}`.
  - `/does-not-exist` returned HTTP `404` with `"404"` heading.
  - Screenshots captured: `final2-1440.png` and `final2-390.png`.

## Live Deployment Status
- **GitHub `main`**: Pushed.
- **Vercel Production**: Deployed and verified at `https://portfolio1-delta-eosin.vercel.app`.
