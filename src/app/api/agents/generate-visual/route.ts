import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  generatePostImage,
  generateBanner,
  generateReel,
  generateVideoFromText,
} from "@/lib/ai/agents/visual";
import type { PostFormat } from "@/types";

export const maxDuration = 180;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, prompt, postId, aspectRatio, style, imageUrl } =
      (await request.json()) as {
        type: "image" | "banner" | "reel" | "video";
        prompt: string;
        postId?: string;
        aspectRatio?: "square" | "landscape" | "portrait";
        style?: "professional" | "illustrative" | "photographic";
        imageUrl?: string;
      };

    if (!type || !prompt) {
      return NextResponse.json(
        { error: "Type and prompt are required" },
        { status: 400 }
      );
    }

    let result;

    switch (type) {
      case "image":
        result = await generatePostImage({ prompt, aspectRatio, style });
        if (postId) {
          await supabase
            .from("posts")
            .update({ image_url: result.url })
            .eq("id", postId);
        }
        return NextResponse.json({ success: true, image: result });

      case "banner":
        result = await generateBanner(prompt);
        return NextResponse.json({ success: true, banner: result });

      case "reel":
        if (!imageUrl) {
          return NextResponse.json(
            { error: "imageUrl required for reel generation" },
            { status: 400 }
          );
        }
        result = await generateReel(imageUrl, prompt);
        if (postId) {
          await supabase
            .from("posts")
            .update({ video_url: result.url })
            .eq("id", postId);
        }
        return NextResponse.json({ success: true, video: result });

      case "video":
        result = await generateVideoFromText(prompt);
        if (postId) {
          await supabase
            .from("posts")
            .update({ video_url: result.url })
            .eq("id", postId);
        }
        return NextResponse.json({ success: true, video: result });

      default:
        return NextResponse.json(
          { error: `Unknown type: ${type}` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Visual generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Visual generation failed",
      },
      { status: 500 }
    );
  }
}
