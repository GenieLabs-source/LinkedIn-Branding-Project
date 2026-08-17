import { NextResponse } from "next/server";
import { renderToPng } from "@/lib/visual/satori-utils";
import { BannerTemplate } from "@/lib/visual/templates/banner";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, headline, tagline, style, primaryColor, accentColor } = body;

    if (!name || !headline) {
      return NextResponse.json(
        { error: "name and headline are required" },
        { status: 400 }
      );
    }

    const png = await renderToPng(
      <BannerTemplate
        name={name}
        headline={headline}
        tagline={tagline}
        style={style}
        primaryColor={primaryColor}
        accentColor={accentColor}
      />,
      1584,
      396
    );

    return new Response(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="linkedin-banner.png"`,
      },
    });
  } catch (error) {
    console.error("Banner generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate banner" },
      { status: 500 }
    );
  }
}
