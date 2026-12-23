import { ImageResponse } from "next/og";

export const alt = "Dive UI — Modern React UI Component Library";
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
          padding: "72px 80px",
          background:
            "radial-gradient(circle at 80% 35%, #102a36 0%, #070d12 58%, #04070a 100%)",
          color: "#f4f6f8",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 28,
            fontWeight: 600,
            color: "#93c5d3",
          }}
        >
          <span>Dive UI</span>
          <span style={{ color: "#334155" }}>·</span>
          <span style={{ color: "#94a3b8", fontSize: 24 }}>@dive registry</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px", maxWidth: "880px" }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.035em",
            }}
          >
            A modern React UI component library.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.45,
              color: "#94a3b8",
            }}
          >
            222+ accessible primitives, AI interfaces, and product blocks powered by Base UI and Tailwind CSS v4.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "28px",
            fontSize: 22,
            color: "#cbd5e1",
          }}
        >
          <span>pnpm dlx shadcn@latest add @dive/button</span>
          <span style={{ color: "#64748b" }}>llms.txt · /api/mcp · public/r</span>
        </div>
      </div>
    ),
    size,
  );
}
