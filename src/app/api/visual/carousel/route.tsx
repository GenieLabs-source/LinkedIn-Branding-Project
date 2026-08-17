import { NextResponse } from "next/server";
import { renderToPng } from "@/lib/visual/satori-utils";
import { CarouselSlideTemplate } from "@/lib/visual/templates/carousel-slide";

interface SlideInput {
  title: string;
  body?: string;
  isCover?: boolean;
  isEnd?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { slides, authorName, primaryColor } = body as {
      slides: SlideInput[];
      authorName?: string;
      primaryColor?: string;
    };

    if (!slides || slides.length < 2) {
      return NextResponse.json(
        { error: "At least 2 slides are required" },
        { status: 400 }
      );
    }

    const totalSlides = slides.length;
    const pngBuffers: Buffer[] = [];

    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      const png = await renderToPng(
        <CarouselSlideTemplate
          slideNumber={i + 1}
          totalSlides={totalSlides}
          title={slide.title}
          body={slide.body}
          isCover={slide.isCover}
          isEnd={slide.isEnd}
          authorName={authorName}
          primaryColor={primaryColor}
        />,
        1080,
        1080
      );
      pngBuffers.push(png);
    }

    const slidesBase64 = pngBuffers.map((buf) => buf.toString("base64"));

    return NextResponse.json({
      slides: slidesBase64,
      count: slidesBase64.length,
    });
  } catch (error) {
    console.error("Carousel generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate carousel" },
      { status: 500 }
    );
  }
}
