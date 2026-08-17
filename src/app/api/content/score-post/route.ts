import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";
import {
  POST_SCORER_SYSTEM,
  buildPostScorerPrompt,
} from "@/lib/ai/prompts/post-scorer";
import type { PostScore } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { postText } = await request.json();

    if (!postText) {
      return NextResponse.json(
        { error: "Post text is required" },
        { status: 400 }
      );
    }

    let positioning: string | undefined;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("positioning_doc")
        .eq("id", user.id)
        .single();
      positioning = profile?.positioning_doc?.positioning_statement;
    }

    const score = await generateJsonWithClaude<PostScore>(
      POST_SCORER_SYSTEM,
      buildPostScorerPrompt(postText, positioning)
    );

    return NextResponse.json(score);
  } catch (error) {
    console.error("Post scoring error:", error);
    return NextResponse.json(
      { error: "Post scoring failed" },
      { status: 500 }
    );
  }
}
