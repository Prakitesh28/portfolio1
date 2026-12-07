import { EditorialNav } from "@/components/chrome/EditorialNav";
import { EditorialProfile } from "@/components/sections/EditorialProfile";
import { EditorialContact } from "@/components/sections/EditorialContact";
import { EditorialCover } from "@/components/sections/EditorialCover";
import { EditorialWork } from "@/components/sections/EditorialWork";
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
        <EditorialCover profile={profile} github={github} />

        {/* 2. Work (Horizontal Pinned Mini-Covers) */}
        <EditorialWork projects={editorial.projects} github={github} />

        {/* 3. Profile Bento (Interview + Skills + Live GitHub Stats + Credentials) */}
        <EditorialProfile profile={profile} github={github} />

        <EditorialContact
          profile={profile}
          monogramSlot={<Monogram size={44} variant="ink" />}
          barcodeSlot={
            <Barcode value={siteUrl} label="ISSUE 01 · DEC 2026 · FREE TO HIRE" />
          }
        />
      </main>
    </>
  );
}
