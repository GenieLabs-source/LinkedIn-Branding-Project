import type { CSSProperties } from "react";

interface BannerProps {
  name: string;
  headline: string;
  tagline?: string;
  style?: "gradient" | "minimal" | "bold" | "geometric";
  primaryColor?: string;
  accentColor?: string;
}

const STYLES: Record<string, (primary: string, accent: string) => CSSProperties> = {
  gradient: (primary, accent) => ({
    background: `linear-gradient(135deg, ${primary} 0%, ${accent} 50%, #0a0a12 100%)`,
  }),
  minimal: () => ({
    background: "#0a0a12",
    borderBottom: "3px solid #3b82f6",
  }),
  bold: (primary) => ({
    background: `linear-gradient(180deg, ${primary} 0%, #0a0a12 100%)`,
  }),
  geometric: (primary, accent) => ({
    background: `linear-gradient(135deg, #0a0a12 60%, ${primary} 60%, ${accent} 100%)`,
  }),
};

export function BannerTemplate({
  name,
  headline,
  tagline,
  style = "gradient",
  primaryColor = "#3b82f6",
  accentColor = "#6366f1",
}: BannerProps) {
  const bgStyle = STYLES[style]?.(primaryColor, accentColor) ?? STYLES.gradient!(primaryColor, accentColor);

  return (
    <div
      style={{
        width: 1584,
        height: 396,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 80px",
        fontFamily: "Inter",
        color: "white",
        ...bgStyle,
      }}
    >
      <div
        style={{
          fontSize: 52,
          fontWeight: 700,
          lineHeight: 1.15,
          marginBottom: 12,
        }}
      >
        {name}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 400,
          opacity: 0.85,
          lineHeight: 1.4,
          maxWidth: 900,
        }}
      >
        {headline}
      </div>
      {tagline && (
        <div
          style={{
            fontSize: 18,
            fontWeight: 400,
            opacity: 0.6,
            marginTop: 10,
          }}
        >
          {tagline}
        </div>
      )}
    </div>
  );
}
