import { generateJson } from "@/lib/ai/router";

// ---------------------------------------------------------------------------
// Types — structured LinkedIn profile data
// ---------------------------------------------------------------------------

export interface ProfileExperience {
  title: string | null;
  company: string | null;
  location: string | null;
  description: string | null;
  starts_at: { year: number | null; month: number | null } | null;
  ends_at: { year: number | null; month: number | null } | null;
}

export interface ProfileEducation {
  school: string | null;
  degree_name: string | null;
  field_of_study: string | null;
  activities_and_societies: string | null;
}

export interface ProfileCertification {
  name: string;
  authority: string | null;
}

export interface ProfileVolunteer {
  title: string;
  company: string;
  cause: string | null;
}

export interface ProfilePost {
  text: string | null;
  num_likes: number;
  num_comments: number;
  num_reposts: number;
}

export interface LinkedInFullProfile {
  full_name: string;
  headline: string;
  summary: string;
  industry: string;
  city: string;
  state: string;
  country_full_name: string;
  linkedin_url: string;
  profile_pic_url: string | null;
  banner_url: string | null;
  follower_count: number;
  connection_count: number;
  experiences: ProfileExperience[];
  education: ProfileEducation[];
  skills: string[];
  certifications: ProfileCertification[];
  volunteer_work: ProfileVolunteer[];
  recommendations: string[];
  languages: string[];
  interests: string[];
  recent_posts: ProfilePost[];
  fetched_at: string;
}

// ---------------------------------------------------------------------------
// Firecrawl API — scrapes a URL and returns markdown
// ---------------------------------------------------------------------------

async function scrapeWithFirecrawl(url: string): Promise<string> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error("FIRECRAWL_API_KEY is not configured");
  }

  const response = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      formats: ["markdown"],
      onlyMainContent: false,
      timeout: 60000,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    if (response.status === 402) {
      throw new Error("Firecrawl credit limit reached — upgrade plan or wait for reset");
    }
    if (response.status === 429) {
      throw new Error("Firecrawl rate limited — try again in a moment");
    }
    throw new Error(
      `Firecrawl scrape failed: ${(err as { error?: string }).error || response.statusText}`
    );
  }

  const data = (await response.json()) as {
    success: boolean;
    data?: { markdown?: string };
  };

  if (!data.success || !data.data?.markdown) {
    throw new Error("Firecrawl returned empty content — the profile may be private");
  }

  return data.data.markdown;
}

// ---------------------------------------------------------------------------
// AI extraction — converts raw markdown into structured profile data
// ---------------------------------------------------------------------------

const EXTRACTION_SYSTEM = `You extract structured LinkedIn profile data from raw page content.
Extract every field precisely from the text. If a field is not visible in the content, use null for optional fields, empty string for required strings, 0 for numbers, and empty arrays for lists.
Never fabricate data that isn't present in the source text.
Return valid JSON only — no markdown fences, no explanation.`;

function buildExtractionPrompt(markdown: string, linkedinUrl: string): string {
  return `Extract a structured LinkedIn profile from this page content.

PAGE CONTENT:
${markdown}

Return JSON matching this exact schema:
{
  "full_name": "string",
  "headline": "string",
  "summary": "string (the About section text)",
  "industry": "string (infer from their experience if not explicitly shown)",
  "city": "string",
  "state": "string",
  "country_full_name": "string",
  "linkedin_url": "${linkedinUrl}",
  "profile_pic_url": "string url or null",
  "banner_url": "string url or null",
  "follower_count": number,
  "connection_count": number,
  "experiences": [
    {
      "title": "job title",
      "company": "company name",
      "location": "string or null",
      "description": "role description or null",
      "starts_at": { "year": 2020, "month": 6 },
      "ends_at": { "year": 2023, "month": 12 } or null for current roles
    }
  ],
  "education": [
    {
      "school": "string",
      "degree_name": "string or null",
      "field_of_study": "string or null",
      "activities_and_societies": "string or null"
    }
  ],
  "skills": ["skill1", "skill2"],
  "certifications": [{ "name": "cert name", "authority": "issuer or null" }],
  "volunteer_work": [{ "title": "role", "company": "org", "cause": "cause or null" }],
  "recommendations": ["full text of each recommendation received"],
  "languages": ["language1"],
  "interests": ["interest/topic"],
  "recent_posts": [
    {
      "text": "full post text",
      "num_likes": 0,
      "num_comments": 0,
      "num_reposts": 0
    }
  ]
}

Rules:
- Extract ALL experiences, education entries, skills, etc. — don't truncate
- For dates, parse "Jan 2020" as { "year": 2020, "month": 1 }
- For "Present" end dates, use null for ends_at
- Follower/connection counts: parse "1,234 followers" as 1234
- Include full post text when available, with engagement numbers
- If the page shows "500+ connections", use 500`;
}

async function extractProfileFromMarkdown(
  markdown: string,
  linkedinUrl: string
): Promise<LinkedInFullProfile> {
  return generateJson<LinkedInFullProfile>({
    task: "profile-analysis",
    system: EXTRACTION_SYSTEM,
    prompt: buildExtractionPrompt(markdown, linkedinUrl),
    maxTokens: 8192,
    temperature: 0.1,
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function fetchFullProfile(
  linkedinUrl: string
): Promise<LinkedInFullProfile> {
  const markdown = await scrapeWithFirecrawl(linkedinUrl);
  const profile = await extractProfileFromMarkdown(markdown, linkedinUrl);

  profile.fetched_at = new Date().toISOString();
  profile.linkedin_url = linkedinUrl;

  return profile;
}
