interface CarouselSlideProps {
  slideNumber: number;
  totalSlides: number;
  title: string;
  body?: string;
  isCover?: boolean;
  isEnd?: boolean;
  authorName?: string;
  primaryColor?: string;
}

export function CarouselSlideTemplate({
  slideNumber,
  totalSlides,
  title,
  body,
  isCover,
  isEnd,
  authorName,
  primaryColor = "#3b82f6",
}: CarouselSlideProps) {
  return (
    <div
      style={{
        width: 1080,
        height: 1080,
        display: "flex",
        flexDirection: "column",
        justifyContent: isCover || isEnd ? "center" : "flex-start",
        alignItems: isCover || isEnd ? "center" : "flex-start",
        padding: "80px",
        fontFamily: "Inter",
        color: "white",
        background: isCover
          ? `linear-gradient(145deg, ${primaryColor} 0%, #0a0a12 70%)`
          : isEnd
            ? `linear-gradient(145deg, #0a0a12 30%, ${primaryColor}44 100%)`
            : "#0a0a12",
      }}
    >
      {!isCover && !isEnd && (
        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: primaryColor,
            marginBottom: 24,
            letterSpacing: 2,
          }}
        >
          {String(slideNumber).padStart(2, "0")} / {String(totalSlides).padStart(2, "0")}
        </div>
      )}

      <div
        style={{
          fontSize: isCover ? 56 : isEnd ? 44 : 42,
          fontWeight: 700,
          lineHeight: 1.2,
          textAlign: isCover || isEnd ? "center" : "left",
          maxWidth: 920,
          marginBottom: body ? 32 : 0,
        }}
      >
        {title}
      </div>

      {body && (
        <div
          style={{
            fontSize: 24,
            fontWeight: 400,
            lineHeight: 1.6,
            opacity: 0.8,
            maxWidth: 880,
            textAlign: isCover || isEnd ? "center" : "left",
          }}
        >
          {body}
        </div>
      )}

      {isEnd && authorName && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: 40,
            gap: 12,
          }}
        >
          <div
            style={{ width: 40, height: 3, backgroundColor: primaryColor }}
          />
          <div style={{ fontSize: 20, opacity: 0.6 }}>{authorName}</div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: `${(slideNumber / totalSlides) * 100}%`,
          height: 4,
          backgroundColor: primaryColor,
        }}
      />
    </div>
  );
}
