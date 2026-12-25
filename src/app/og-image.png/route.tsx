import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", padding: 82, display: "flex", flexDirection: "column",
      background: "linear-gradient(130deg, #10141d 30%, #143b42)", color: "white",
    }}>
      <div style={{ color: "#99f6e4", fontSize: 64, fontWeight: 700 }}>JS2Go</div>
      <div style={{ marginTop: 96, fontSize: 84, fontWeight: 700 }}>HTML, CSS &amp; JavaScript</div>
      <div style={{ marginTop: 22, fontSize: 48, color: "#ced8e2" }}>Write, run and share code in your browser.</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
