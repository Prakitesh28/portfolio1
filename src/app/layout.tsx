import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { getProfile, getSiteUrl } from "@/lib/data";
import "./globals.css";

const instrumentSerif = localFont({
  src: "./fonts/InstrumentSerif-Regular.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const figtree = localFont({
  src: "./fonts/Figtree-Variable.woff2",
  weight: "300 900",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = getSiteUrl();
const profile = getProfile();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FEF8F7",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — Full-Stack & Applied AI/ML`,
    template: `%s | ${profile.name}`,
  },
  description:
    "Computer science student at IEM Kolkata building web apps and AI/ML projects. Looking for software or AI/ML internships.",
  keywords: [
    "Prakitesh Bakshi",
    "Portfolio",
    "IEM Kolkata",
    "Kolkata, West Bengal",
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
    siteName: profile.name,
    title: `${profile.name} — Full-Stack & Applied AI/ML`,
    description:
      "Computer science student at IEM Kolkata building web apps and AI/ML projects.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — Full-Stack & Applied AI/ML`,
    description:
      "Computer science student at IEM Kolkata building web apps and AI/ML projects.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const currentProfile = getProfile();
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

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${figtree.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#FEF8F7] text-[#2D1B19] font-sans antialiased selection:bg-[#FBEBFD] selection:text-[#2D1B19]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
