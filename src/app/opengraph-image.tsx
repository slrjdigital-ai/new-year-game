import { ImageResponse } from "next/og";

export const alt = "SLRJ Digital — New Year 2027 Website Offer (25% OFF)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 18% 20%, rgba(166, 61, 255, 0.35), transparent 45%), radial-gradient(circle at 85% 25%, rgba(54, 125, 245, 0.25), transparent 45%), linear-gradient(135deg, #080d1c 0%, #011842 55%, #0b0d14 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          border: "2px solid rgba(255, 215, 0, 0.35)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(255, 215, 0, 0.55)",
              background: "rgba(255, 215, 0, 0.12)",
              color: "#fde047",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "2px",
            }}
          >
            NEW YEAR 2027 OFFER
          </div>
          <div style={{ fontSize: "22px", color: "#cbd5e1", fontWeight: 600 }}>
            SLRJ DIGITAL
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#ffd700",
            }}
          >
            New Year. New Website. New Customers.
          </div>
          <div style={{ fontSize: "28px", color: "#e2e8f0", lineHeight: 1.35 }}>
            Gold (50% Off) · Silver (35% Off) · Bronze (25% Off) + Free Maintenance
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255, 215, 0, 0.25)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#cbd5e1",
          }}
        >
          <div>Andhra Pradesh &amp; Telangana · Learn. Build. Grow.</div>
          <div style={{ color: "#ffd700", fontWeight: 700 }}>offer.slrjdigital.in</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
