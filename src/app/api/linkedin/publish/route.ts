import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { publishToLinkedIn, publishWithImage } from "@/lib/linkedin/oauth";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = (await request.json()) as { postId: string };

    if (!postId) {
      return NextResponse.json(
        { error: "postId is required" },
        { status: 400 }
      );
    }

    // Fetch user's LinkedIn credentials
    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "linkedin_access_token, linkedin_person_urn, linkedin_token_expires_at, vacation_mode"
      )
      .eq("id", user.id)
      .single();

    if (!profile?.linkedin_access_token || !profile?.linkedin_person_urn) {
      return NextResponse.json(
        { error: "LinkedIn not connected. Go to Settings to connect." },
        { status: 400 }
      );
    }

    // Check token expiration
    if (
      profile.linkedin_token_expires_at &&
      new Date(profile.linkedin_token_expires_at) < new Date()
    ) {
      return NextResponse.json(
        { error: "LinkedIn token expired. Please reconnect in Settings." },
        { status: 401 }
      );
    }

    // Check vacation mode
    if (profile.vacation_mode) {
      return NextResponse.json(
        { error: "Vacation mode is ON. Disable it to publish." },
        { status: 400 }
      );
    }

    // Fetch the post
    const { data: post } = await supabase
      .from("posts")
      .select("*")
      .eq("id", postId)
      .eq("user_id", user.id)
      .single();

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.status === "posted") {
      return NextResponse.json(
        { error: "Post already published" },
        { status: 400 }
      );
    }

    // Build the post text: hook + body
    const postText = post.hook
      ? `${post.hook}\n\n${post.content}`
      : post.content;

    // Publish to LinkedIn
    let linkedinPostId: string;

    if (post.image_url && (post.format === "image" || post.format === "carousel")) {
      linkedinPostId = await publishWithImage(
        profile.linkedin_person_urn,
        profile.linkedin_access_token,
        postText,
        post.image_url
      );
    } else {
      linkedinPostId = await publishToLinkedIn({
        personUrn: profile.linkedin_person_urn,
        accessToken: profile.linkedin_access_token,
        text: postText,
      });
    }

    // Update post status
    await supabase
      .from("posts")
      .update({
        status: "posted",
        posted_at: new Date().toISOString(),
        linkedin_post_id: linkedinPostId,
      })
      .eq("id", postId);

    // Update calendar entry if linked
    await supabase
      .from("content_calendar")
      .update({ status: "posted" })
      .eq("post_id", postId);

    return NextResponse.json({
      success: true,
      linkedinPostId,
      postedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("LinkedIn publish error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to publish",
      },
      { status: 500 }
    );
  }
}
