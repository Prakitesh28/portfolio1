import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/chrome/ThemeProvider";
import { PrintResume } from "@/components/print/PrintResume";
import { getEditorial, getProfile, getSiteUrl } from "@/lib/portfolio";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();
const profile = getProfile();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#C8161D" },
    { media: "(prefers-color-scheme: dark)", color: "#1B3A9E" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — The Cover Story | Full-Stack & Applied AI/ML Builder`,
    template: `%s | ${profile.name}`,
  },
  description: profile.about.summary,
  keywords: [
    "Prakitesh Bakshi",
    "Portfolio",
    "IEM Kolkata",
    "Full-Stack Developer",
    "Applied AI/ML",
    "Next.js",
    "TensorFlow",
    "FastAPI",
  ],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: `${profile.name} — Issue 01`,
    title: `${profile.name} — The Cover Story`,
    description: profile.headline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — The Cover Story`,
    description: profile.headline,
  },
};

const KIT_INIT_SCRIPT = `(() => {
  try {
    var saved = localStorage.getItem('pb-kit');
    var kit = (saved === 'home' || saved === 'away')
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'away' : 'home');
    document.documentElement.dataset.kit = kit;
  } catch (e) {
    document.documentElement.dataset.kit = 'home';
  }
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const currentProfile = getProfile();
  const currentEditorial = getEditorial();
  const currentSiteUrl = getSiteUrl();

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: currentProfile.name,
    url: currentSiteUrl,
    email: `mailto:${currentProfile.contact.email}`,
    jobTitle: currentProfile.headline,
    description: currentProfile.about.summary,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kolkata",
      addressRegion: "West Bengal",
      addressCountry: "IN",
    },
    alumniOf: currentProfile.education.map((edu) => ({
      "@type": "EducationalOrganization",
      name: edu.institution,
    })),
    sameAs: [
      currentProfile.contact.githubUrl,
      currentProfile.contact.linkedinUrl,
      currentProfile.contact.leetcodeUrl,
    ],
    knowsAbout: [
      ...currentProfile.skills.languages,
      ...currentProfile.skills.aiMl,
      ...currentProfile.skills.web,
    ],
  };

  const fontClassNames = [
    anton.variable,
    inter.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return (
    <html
      lang="en"
      data-type="software"
      data-site-kind="software"
      data-radius="sharp"
      suppressHydrationWarning
      className={fontClassNames}
    >
      <head>
        <meta name="page-type" content="software" />
        <meta name="site-kind" content="software" />
        <script dangerouslySetInnerHTML={{ __html: KIT_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="bg-[var(--paper)] text-[var(--ink)] font-sans antialiased selection:bg-[#F2C300] selection:text-[#0B0B0F]">
        <a href="#main-content" className="skip-link print:hidden">
          Skip to main content
        </a>
        <ThemeProvider>
          <div className="print:hidden relative min-h-screen">
            {children}
            <div aria-hidden="true" className="pb-grain-overlay hidden md:block" />
          </div>
          <PrintResume profile={currentProfile} editorial={currentEditorial} />
        </ThemeProvider>
      </body>
    </html>
  );
}
