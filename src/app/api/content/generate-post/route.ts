import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateJsonWithClaude } from "@/lib/ai/claude";
import {
  POST_WRITER_SYSTEM,
  buildPostWriterPrompt,
} from "@/lib/ai/prompts/post-writer";
import type { GeneratedPost } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { topic, pillar, postType } = await request.json();

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("positioning_doc, voice_samples")
      .eq("id", user.id)
      .single();

    const positioning = profile?.positioning_doc?.positioning_statement;
    const voiceSamples = profile?.voice_samples;

    const post = await generateJsonWithClaude<GeneratedPost>(
      POST_WRITER_SYSTEM,
      buildPostWriterPrompt(topic, pillar, postType, positioning, voiceSamples)
    );

    return NextResponse.json(post);
  } catch (error) {
    console.error("Post generation error:", error);
    return NextResponse.json(
      { error: "Post generation failed" },
      { status: 500 }
    );
  }
}
