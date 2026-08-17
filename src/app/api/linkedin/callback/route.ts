import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  exchangeCodeForTokens,
  getLinkedInUserInfo,
} from "@/lib/linkedin/oauth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      return NextResponse.redirect(
        new URL(`/settings?linkedin_error=${error}`, request.url)
      );
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL("/settings?linkedin_error=missing_params", request.url)
      );
    }

    // Validate CSRF state
    const storedState = request.cookies.get("linkedin_oauth_state")?.value;
    if (!storedState || storedState !== state) {
      return NextResponse.redirect(
        new URL("/settings?linkedin_error=invalid_state", request.url)
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code);

    // Fetch LinkedIn profile data
    const userInfo = await getLinkedInUserInfo(tokens.access_token);

    // Calculate token expiration
    const expiresAt = new Date(
      Date.now() + tokens.expires_in * 1000
    ).toISOString();

    // Save tokens and profile data
    await supabase
      .from("profiles")
      .update({
        linkedin_access_token: tokens.access_token,
        linkedin_refresh_token: tokens.refresh_token || null,
        linkedin_token_expires_at: expiresAt,
        linkedin_person_urn: userInfo.sub,
        linkedin_avatar_url: userInfo.picture || null,
        full_name: userInfo.name || undefined,
        linkedin_headline: undefined,
      })
      .eq("id", user.id);

    // Clear the state cookie
    const response = NextResponse.redirect(
      new URL("/settings?linkedin_connected=true", request.url)
    );
    response.cookies.delete("linkedin_oauth_state");

    return response;
  } catch (error) {
    console.error("LinkedIn callback error:", error);
    return NextResponse.redirect(
      new URL(
        `/settings?linkedin_error=${encodeURIComponent(
          error instanceof Error ? error.message : "callback_failed"
        )}`,
        request.url
      )
    );
  }
}
