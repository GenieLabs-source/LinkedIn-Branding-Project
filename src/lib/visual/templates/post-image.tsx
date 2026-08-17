interface PostImageProps {
  title: string;
  subtitle?: string;
  authorName?: string;
  style?: "quote" | "stat" | "tip" | "announcement";
  primaryColor?: string;
}

export function PostImageTemplate({
  title,
  subtitle,
  authorName,
  style = "quote",
  primaryColor = "#3b82f6",
}: PostImageProps) {
  const isQuote = style === "quote";
  const isStat = style === "stat";

  return (
    <div
      style={{
        width: 1200,
        height: 1200,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "80px",
        fontFamily: "Inter",
        color: "white",
        background: `linear-gradient(145deg, #0a0a12 0%, #111127 50%, ${primaryColor}22 100%)`,
      }}
    >
      {isQuote && (
        <div
          style={{
            fontSize: 120,
            color: primaryColor,
            fontWeight: 700,
            marginBottom: -20,
            lineHeight: 1,
          }}
        >
          {"“"}
        </div>
      )}

      <div
        style={{
          fontSize: isStat ? 96 : 48,
          fontWeight: 700,
          textAlign: "center",
          lineHeight: 1.2,
          maxWidth: 1000,
          marginBottom: 20,
        }}
      >
        {title}
      </div>

      {subtitle && (
        <div
          style={{
            fontSize: isStat ? 28 : 24,
            fontWeight: 400,
            textAlign: "center",
            opacity: 0.7,
            maxWidth: 800,
          }}
        >
          {subtitle}
        </div>
      )}

      {authorName && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: 40,
            gap: 12,
          }}
        >
          <div
            style={{
              width: 40,
              height: 3,
              backgroundColor: primaryColor,
            }}
          />
          <div style={{ fontSize: 20, fontWeight: 400, opacity: 0.6 }}>
            {authorName}
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${primaryColor}, transparent)`,
        }}
      />
    </div>
  );
}
