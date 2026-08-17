// ---------------------------------------------------------------------------
// LinkedIn OAuth 2.0 — Authorization Code Flow
//
// Scopes: openid, profile, email, w_member_social (for posting)
// Docs: https://learn.microsoft.com/en-us/linkedin/shared/authentication/
// ---------------------------------------------------------------------------

const LINKEDIN_AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const LINKEDIN_USERINFO_URL = "https://api.linkedin.com/v2/userinfo";

function getConfig() {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "LinkedIn OAuth not configured — set LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_REDIRECT_URI in .env.local"
    );
  }

  return { clientId, clientSecret, redirectUri };
}

export function getLinkedInAuthUrl(state: string): string {
  const { clientId, redirectUri } = getConfig();

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: "openid profile email w_member_social",
  });

  return `${LINKEDIN_AUTH_URL}?${params.toString()}`;
}

export interface LinkedInTokens {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  refresh_token_expires_in?: number;
  scope: string;
}

export async function exchangeCodeForTokens(
  code: string
): Promise<LinkedInTokens> {
  const { clientId, clientSecret, redirectUri } = getConfig();

  const res = await fetch(LINKEDIN_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LinkedIn token exchange failed (${res.status}): ${body}`);
  }

  return res.json();
}

export interface LinkedInUserInfo {
  sub: string;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  email: string;
  email_verified: boolean;
}

export async function getLinkedInUserInfo(
  accessToken: string
): Promise<LinkedInUserInfo> {
  const res = await fetch(LINKEDIN_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`LinkedIn userinfo failed (${res.status})`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Post to LinkedIn — UGC Post API (v2)
// ---------------------------------------------------------------------------

interface LinkedInPostOptions {
  personUrn: string;
  accessToken: string;
  text: string;
  imageUrl?: string;
  articleUrl?: string;
  articleTitle?: string;
}

export async function publishToLinkedIn(
  options: LinkedInPostOptions
): Promise<string> {
  const { personUrn, accessToken, text, imageUrl, articleUrl, articleTitle } =
    options;

  // Build the share content
  const shareContent: Record<string, unknown> = {
    author: `urn:li:person:${personUrn}`,
    lifecycleState: "PUBLISHED",
    specificContent: {
      "com.linkedin.ugc.ShareContent": {
        shareCommentary: { text },
        shareMediaCategory: imageUrl
          ? "IMAGE"
          : articleUrl
            ? "ARTICLE"
            : "NONE",
        ...(articleUrl && {
          media: [
            {
              status: "READY",
              originalUrl: articleUrl,
              title: { text: articleTitle || text.slice(0, 100) },
            },
          ],
        }),
      },
    },
    visibility: {
      "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
    },
  };

  const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(shareContent),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LinkedIn publish failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  return data.id;
}

// ---------------------------------------------------------------------------
// Upload image to LinkedIn before posting
// ---------------------------------------------------------------------------

export async function uploadImageToLinkedIn(
  personUrn: string,
  accessToken: string,
  imageUrl: string
): Promise<string> {
  // Step 1: Register upload
  const registerRes = await fetch(
    "https://api.linkedin.com/v2/assets?action=registerUpload",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        registerUploadRequest: {
          recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
          owner: `urn:li:person:${personUrn}`,
          serviceRelationships: [
            {
              relationshipType: "OWNER",
              identifier: "urn:li:userGeneratedContent",
            },
          ],
        },
      }),
    }
  );

  if (!registerRes.ok) {
    throw new Error(`LinkedIn image register failed (${registerRes.status})`);
  }

  const registerData = await registerRes.json();
  const uploadUrl =
    registerData.value.uploadMechanism[
      "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
    ].uploadUrl;
  const asset = registerData.value.asset;

  // Step 2: Download image from our URL
  const imageRes = await fetch(imageUrl);
  const imageBuffer = await imageRes.arrayBuffer();

  // Step 3: Upload to LinkedIn
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "image/png",
    },
    body: imageBuffer,
  });

  if (!uploadRes.ok) {
    throw new Error(`LinkedIn image upload failed (${uploadRes.status})`);
  }

  return asset;
}

export async function publishWithImage(
  personUrn: string,
  accessToken: string,
  text: string,
  imageUrl: string
): Promise<string> {
  const asset = await uploadImageToLinkedIn(personUrn, accessToken, imageUrl);

  const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify({
      author: `urn:li:person:${personUrn}`,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text },
          shareMediaCategory: "IMAGE",
          media: [
            {
              status: "READY",
              media: asset,
            },
          ],
        },
      },
      visibility: {
        "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LinkedIn publish with image failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  return data.id;
}
