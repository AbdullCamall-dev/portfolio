import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export function GET() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 80, background: "#000", color: "#f5f5f5" }}>
      <div style={{ color: "#ff4545", fontSize: 90, fontWeight: 700 }}>{profile.name}</div>
      <div style={{ fontSize: 38, marginTop: 24 }}>{profile.title}</div>
      <div style={{ fontSize: 30, marginTop: 24 }}>{profile.location}</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
