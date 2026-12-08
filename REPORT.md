# Portfolio Upgrade Report

## Summary of Changes
- **Safety Backup**: Tagged `main` as `backup-before-upgrade` and pushed the tag to `origin`.
- **Glass Surfaces & Ambient Depth**:
  - Added `AmbientLayer` (`src/components/AmbientLayer.tsx`) with drifting soft `#3300FF` and `#FBEBFD` blurred background blobs and a 60fps top scroll progress bar (`transform: scaleX`).
  - Added frosted glass (`.glass-surface`, `.glass-label` in `src/app/globals.css`) with solid AA-contrast fallbacks (`rgba(254, 248, 247, 0.96)` / `rgba(251, 235, 253, 0.96)`) on the Top Bar, floating `*` labels, pills, and contact card.
- **Interactive Hero Portrait (`src/components/Poster.tsx`)**:
  - Gentle 3D cursor tilt (`perspective(800px) rotateX/Y`) with a moving radial light reflection overlay (without altering or distorting the face).
  - Hovering the photo spreads the two `#FBEBFD` labels outward around the monitor.
  - Click, tap, or keyboard (`Enter`/`Space`) cycles through three states: `"👋 Hey! I'm Prakitesh"`, skill chips (`Next.js`, `Python`, `TensorFlow`, `FastAPI`), and `"open to internships"`.
- **Motion (`src/app/globals.css`, `src/components/MagneticPill.tsx`)**:
  - Single hero entrance animation on load (`hero-entrance`).
  - Monitors tilt into place on scroll via `IntersectionObserver` (60fps `transform` + `opacity`, no scroll hijacking).
  - Magnetic pill buttons (`MagneticPill`) for URL bars, Resume, Email, Live demo, and Code actions.
  - Full `prefers-reduced-motion: reduce` support.
- **Automatic Email (`src/app/api/contact/route.ts`, `src/components/ContactForm.tsx`)**:
  - Implemented `POST /api/contact` using `nodemailer` + Gmail SMTP (`smtp.gmail.com:465`), sending inquiries to `prakiteshbakshi28@gmail.com` with `replyTo` set to the sender and sending the sender a fixed thank-you email with the resume link (`https://portfolio1-delta-eosin.vercel.app/cv.pdf`) without echoing their text.
  - Added input validation, honeypot (`website`), and per-IP (5 / 15m) + per-email (3 / 15m) rate limits.
  - Added `GET /api/contact` status check and `mailto:prakiteshbakshi28@gmail.com` fallback when `GMAIL_USER` / `GMAIL_APP_PASSWORD` are not set.
- **Recruiter Essentials (`src/app/page.tsx`)**:
  - First screen includes who I am, role wanted (`Seeking Software / AI-ML Internships`), `Resume (PDF)`, and `prakiteshbakshi28@gmail.com`.
  - Each project displays one-line `Problem`, `Built`, and `Result` grounded in `data/editorial.json`, plus working `Live demo` (where available) and `Code` buttons.

## Verification Results
- **`npm run lint`**: Passed (`0` errors, `0` warnings).
- **`npm run build`**: Passed cleanly.
- **Lighthouse (production `next start`)**: **Performance 97**, **Accessibility 100**.
- **Responsive & Interactive Checks**:
  - `1440px`, `390px`, `360px`: `scrollWidth === innerWidth` (no horizontal overflow), `0` missing image `alt` attributes.
  - Verified all 3 interactive portrait click states (`"👋 Hey! I'm Prakitesh"`, skill chips, `"open to internships"`).
  - Verified all project live/repo URLs and GitHub profile URL return HTTP `200`.
  - Screenshots captured: `upgrade-1440.png` and `upgrade-390.png`.

## What Works vs. What Does Not
- **Works**: Glass surfaces with solid fallback, drifting blobs, scroll progress bar, hero entrance, scroll-tilt monitors, magnetic pills, interactive 3D portrait + 3-state cycle, recruiter first-screen essentials, project Problem/Built/Result summaries, Live demo/Code links, `GET /api/contact` status detection, and `mailto:` fallback.
- **Not Active Yet (Missing Credentials)**: `GMAIL_USER` and `GMAIL_APP_PASSWORD` are not set in `.env.local` or Vercel environment variables, so a live test email could not be sent and the contact section displays the `mailto:prakiteshbakshi28@gmail.com` fallback. To enable automatic SMTP delivery, add `GMAIL_USER` and `GMAIL_APP_PASSWORD` in Vercel Project Settings -> Environment Variables and redeploy.

## Live Deployment Status
- **GitHub `main`**: Pushed.
- **Vercel Production**: Deployed and verified at `https://portfolio1-delta-eosin.vercel.app`.
