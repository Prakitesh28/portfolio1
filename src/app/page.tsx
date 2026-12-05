import { EditorialNav } from "@/components/chrome/EditorialNav";
import { BentoProfile } from "@/components/sections/BentoProfile";
import { ContactBackCover } from "@/components/sections/ContactBackCover";
import { CoverHero } from "@/components/sections/CoverHero";
import { WorkSection } from "@/components/sections/WorkSection";
import { Barcode } from "@/components/ui/Barcode";
import { Monogram } from "@/components/ui/Monogram";
import { getGitHubSnapshot } from "@/lib/github";
import { getEditorial, getProfile, getSiteUrl } from "@/lib/portfolio";

export const revalidate = 3600;

export default async function HomePage() {
  const profile = getProfile();
  const editorial = getEditorial();
  const siteUrl = getSiteUrl();
  const github = await getGitHubSnapshot();

  return (
    <>
      <EditorialNav monogramSlot={<Monogram size={36} variant="badge" />} />

      <main id="main-content">
        {/* 1. Cover (100svh) */}
        <CoverHero profile={profile} editorial={editorial} github={github} />

        {/* 2. Work (Horizontal Pinned Mini-Covers) */}
        <WorkSection projects={editorial.projects} github={github} />

        {/* 3. Profile Bento (Interview + Skills + Live GitHub Stats + Credentials) */}
        <BentoProfile profile={profile} github={github} />

        {/* 4. Contact & Back-Cover Footer */}
        <ContactBackCover
          profile={profile}
          editorial={editorial}
          monogramSlot={<Monogram size={44} variant="ink" />}
          barcodeSlot={
            <Barcode value={siteUrl} label="ISSUE 01 · DEC 2026 · FREE TO HIRE" />
          }
        />
      </main>
    </>
  );
}
