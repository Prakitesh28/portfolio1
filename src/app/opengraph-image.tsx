import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/portfolio";

export const alt = "Prakitesh Bakshi — Full-Stack & Applied AI/ML";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const profile = getProfile();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FEF8F7",
          color: "#2D1B19",
          padding: "48px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span>PRAKITESH BAKSHI</span>
          <span>THINGS I BUILD</span>
          <span>RESUME</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "24px",
          }}
        >
          <div
            style={{
              fontSize: "108px",
              lineHeight: 0.9,
              fontFamily: "serif",
              letterSpacing: "-0.03em",
            }}
          >
            prakitesh bakshi
          </div>

          <div
            style={{
              fontSize: "26px",
              maxWidth: "760px",
              lineHeight: 1.4,
            }}
          >
            Computer science student at IEM Kolkata building web apps and AI/ML projects.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "520px",
              height: "150px",
              borderRadius: "16px",
              border: "2px solid #2D1B19",
              backgroundColor: "#3300FF",
              color: "#FEF8F7",
              fontSize: "24px",
            }}
          >
            {profile.contact.githubUrl.replace("https://", "")}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#FBEBFD",
              border: "2px solid #2D1B19",
              borderRadius: "9999px",
              padding: "10px 26px",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            * Full-stack web &amp; applied AI/ML
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
