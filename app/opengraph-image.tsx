import { ImageResponse } from "next/og"
import { STUDIO_CONFIG } from "@/data/studio"

export const alt = `${STUDIO_CONFIG.brandName} — Custom Website Production Studio`
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #ffffff 0%, #f1f3f6 52%, #d8dce2 100%)",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        {/* macOS Window Frame */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            borderRadius: "24px",
            background: "rgba(255, 255, 255, 0.92)",
            border: "1px solid rgba(15, 23, 42, 0.12)",
            boxShadow: "0 30px 80px rgba(15, 23, 42, 0.16)",
            overflow: "hidden",
          }}
        >
          {/* Window Title Bar */}
          <div
            style={{
              height: "56px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 28px",
              background: "rgba(246, 246, 248, 0.9)",
              borderBottom: "1px solid rgba(15, 23, 42, 0.08)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "14px", height: "14px", borderRadius: "999px", background: "#FF5F57" }} />
              <div style={{ width: "14px", height: "14px", borderRadius: "999px", background: "#FEBC2E" }} />
              <div style={{ width: "14px", height: "14px", borderRadius: "999px", background: "#28C840" }} />
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 600,
                color: "#475569",
                letterSpacing: "0.02em",
              }}
            >
              {`${STUDIO_CONFIG.brandName} — Finder`}
            </div>
            <div style={{ display: "flex", width: "62px" }} />
          </div>

          {/* Main Content */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "52px 56px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div
                style={{
                  display: "flex",
                  alignSelf: "flex-start",
                  padding: "8px 18px",
                  borderRadius: "999px",
                  background: "rgba(37, 99, 235, 0.1)",
                  border: "1px solid rgba(37, 99, 235, 0.22)",
                  color: "#2563eb",
                  fontSize: "18px",
                  fontWeight: 700,
                }}
              >
                {STUDIO_CONFIG.subtitle}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "64px",
                  fontWeight: 800,
                  color: "#0f172a",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                {STUDIO_CONFIG.brandName}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "28px",
                  fontWeight: 500,
                  color: "#475569",
                  lineHeight: 1.4,
                }}
              >
                {"Custom Website Design · Next.js Engineering · SEO & Conversion"}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: "14px" }}>
                {["Portfolio", "Services & Process", "Pricing Estimator", "Contact"].map((pill) => (
                  <div
                    key={pill}
                    style={{
                      display: "flex",
                      padding: "10px 18px",
                      borderRadius: "12px",
                      background: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                      color: "#1e293b",
                      fontSize: "18px",
                      fontWeight: 600,
                    }}
                  >
                    {pill}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#2563eb",
                }}
              >
                findcategory.co.kr
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
