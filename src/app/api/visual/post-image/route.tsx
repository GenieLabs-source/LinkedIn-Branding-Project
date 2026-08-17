import { NextResponse } from "next/server";
import { renderToPng } from "@/lib/visual/satori-utils";
import { PostImageTemplate } from "@/lib/visual/templates/post-image";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, subtitle, authorName, style, primaryColor } = body;

    if (!title) {
      return NextResponse.json(
        { error: "title is required" },
        { status: 400 }
      );
    }

    const png = await renderToPng(
      <PostImageTemplate
        title={title}
        subtitle={subtitle}
        authorName={authorName}
        style={style}
        primaryColor={primaryColor}
      />,
      1200,
      1200
    );

    return new Response(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="linkedin-post-image.png"`,
      },
    });
  } catch (error) {
    console.error("Post image generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate post image" },
      { status: 500 }
    );
  }
}
