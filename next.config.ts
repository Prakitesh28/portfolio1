import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Note: Next.js 16.5.0 removed experimental.viewTransition from config schema;
  // View Transitions are driven directly via document.startViewTransition() in TransitionLink & ThemeProvider.
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 1080, 1600, 2400],
  },
};

export default nextConfig;
