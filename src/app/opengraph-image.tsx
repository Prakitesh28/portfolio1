import { ImageResponse } from "next/og";
import { getEditorial, getProfile } from "@/lib/portfolio";

export const alt = "Prakitesh Bakshi — The Cover Story (Issue 01 · 2026)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const profile = getProfile();
  const editorial = getEditorial();
  const featured = editorial.projects.slice(0, 3);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#C8161D",
          color: "#F4F1EA",
          padding: "36px 44px",
          border: "10px solid #0B0B0F",
          fontFamily: "sans-serif",
          justifyContent: "space-between",
        }}
      >
        {/* Top Masthead Band */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "3px solid #0B0B0F",
            paddingBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                backgroundColor: "#0B0B0F",
                color: "#F2C300",
                padding: "6px 14px",
                fontSize: "18px",
                fontWeight: 800,
                letterSpacing: "2px",
              }}
            >
              ISSUE 01 · 2026
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 700,
                letterSpacing: "1.5px",
                color: "#F4F1EA",
              }}
            >
              THE OFFICIAL PRAKITESH BAKSHI PORTFOLIO
            </div>
          </div>

          {/* Original PB Monogram SVG */}
          <svg
            width="54"
            height="54"
            viewBox="0 0 64 64"
            fill="none"
          >
            <rect width="64" height="64" fill="#5A0F14" />
            <rect
              x="3"
              y="3"
              width="58"
              height="58"
              stroke="#F4F1EA"
              strokeWidth="2.5"
            />
            <path
              d="M11 49V15H23.2C28.8 15 32 18.4 32 24.5C32 30.5 28.8 33.9 23.2 33.9H18V49H11ZM18 28H22.3C24.2 28 25.1 26.8 25.1 24.5C25.1 22.2 24.2 21 22.3 21H18V28Z"
              fill="#F4F1EA"
            />
            <path
              d="M34 49V15H45.2C50.1 15 52.8 17.9 52.8 22.9C52.8 26.3 51.2 28.8 48.6 30C51.8 31.2 53.5 34 53.5 38.4C53.5 44.5 50.3 49 44.8 49H34ZM40.8 28H44C45.7 28 46.5 26.9 46.5 24.4C46.5 22 45.7 20.9 44 20.9H40.8V28ZM40.8 43H44.3C46.2 43 47.1 41.8 47.1 38.9C47.1 36.1 46.2 34.8 44.3 34.8H40.8V43Z"
              fill="#F4F1EA"
            />
            <circle cx="53" cy="11" r="3" fill="#F2C300" />
          </svg>
        </div>

        {/* Center Cover Title + Quote */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "136px",
              fontWeight: 900,
              letterSpacing: "-4px",
              lineHeight: 0.88,
              color: "#FFFFFF",
            }}
          >
            PRAKITESH
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "24px",
              borderTop: "3px solid #F4F1EA",
              borderBottom: "3px solid #F4F1EA",
              padding: "12px 0",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "34px",
                fontWeight: 900,
                color: "#F2C300",
                letterSpacing: "1px",
              }}
            >
              + &ldquo;{profile.about.voiceQuote}&rdquo;
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 700,
                color: "#F4F1EA",
              }}
            >
              {profile.headline}
            </div>
          </div>
        </div>

        {/* Bottom Featured Callouts */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            justifyContent: "space-between",
            gap: "18px",
          }}
        >
          {featured.map((proj) => (
            <div
              key={proj.slug}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                backgroundColor: "#0B0B0F",
                border: "2px solid #F2C300",
                padding: "14px 18px",
                gap: "6px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#F2C300",
                  letterSpacing: "1.5px",
                }}
              >
                {proj.issueNumber}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "22px",
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                {proj.displayTitle}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "14px",
                  color: "#F4F1EA",
                }}
              >
                {proj.stack.slice(0, 3).join(" · ")}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
