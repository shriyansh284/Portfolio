import { ImageResponse } from "next/og";
import { impactMetrics, profile } from "@/content/profile";

export const alt = `${profile.name}: AI/ML Engineer & Data Analyst`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(circle at 85% 20%, rgba(76,141,255,0.35), transparent 45%), radial-gradient(circle at 70% 90%, rgba(155,123,255,0.28), transparent 45%), #080B12",
          color: "#E8ECF4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              border: "2px solid #7C9CFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 700,
              background: "#0E1320",
            }}
          >
            SB
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 600 }}>{profile.name}</div>
            <div style={{ fontSize: 20, color: "#8B93A7" }}>{`AI/ML Engineer · Data Analyst · ${profile.location}`}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 600, letterSpacing: -3, lineHeight: 1.04 }}>
          <div>Building Intelligence.</div>
          <div style={{ color: "#9DB8FF" }}>Turning Data Into Decisions.</div>
        </div>
        <div style={{ display: "flex", gap: 40, fontSize: 20, color: "#8B93A7" }}>
          {impactMetrics.slice(0, 3).map((m) => (
            <div key={m.label} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 40, color: "#E8ECF4", fontWeight: 600 }}>{`${m.value}${m.suffix}`}</div>
              <div>{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
