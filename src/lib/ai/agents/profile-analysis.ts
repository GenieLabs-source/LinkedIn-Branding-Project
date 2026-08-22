import { generateJson } from "../router";
import type { ProfileDeepAnalysis } from "@/types";
import type {
  LinkedInFullProfile,
  ProfileExperience,
  ProfileEducation,
} from "@/lib/linkedin/firecrawl";

const PROFILE_ANALYSIS_SYSTEM = `You are a senior LinkedIn profile strategist and personal branding expert.
You analyze LinkedIn profiles the way a top recruiter, hiring manager, and brand consultant would — examining every element for effectiveness, gaps, and opportunities.

Your analysis must be specific, actionable, and brutally honest. Generic advice like "improve your headline" is useless.
Instead, say exactly what's wrong and provide concrete alternatives.

Return valid JSON only.`;

function formatDate(d: { year: number | null; month: number | null } | null): string {
  if (!d || !d.year) return "";
  return d.month ? `${d.month}/${d.year}` : `${d.year}`;
}

function formatExperience(exp: ProfileExperience): string {
  const dates = [formatDate(exp.starts_at), exp.ends_at ? formatDate(exp.ends_at) : "Present"]
    .filter(Boolean)
    .join(" – ");
  return [
    `${exp.title || "Unknown Role"} at ${exp.company || "Unknown Company"}`,
    dates ? `(${dates})` : "",
    exp.location ? `Location: ${exp.location}` : "",
    exp.description ? `Description: ${exp.description}` : "",
  ]
    .filter(Boolean)
    .join("\n  ");
}

function formatEducation(edu: ProfileEducation): string {
  return [
    `${edu.degree_name || ""} ${edu.field_of_study ? `in ${edu.field_of_study}` : ""}`.trim(),
    edu.school ? `at ${edu.school}` : "",
    edu.activities_and_societies ? `Activities: ${edu.activities_and_societies}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function buildProfileAnalysisPrompt(
  userProfile: Record<string, unknown>,
  userPosts: string[]
): string {
  const raw = userProfile as unknown as LinkedInFullProfile | null;

  const hasRichData = raw && raw.fetched_at;

  const name = hasRichData ? raw.full_name : (userProfile.full_name as string) || "Unknown";
  const headline = hasRichData ? raw.headline : (userProfile.headline as string) || (userProfile.linkedin_headline as string) || "Not set";
  const summary = hasRichData ? raw.summary : (userProfile.summary as string) || (userProfile.linkedin_about as string) || "Not provided";
  const industry = hasRichData ? raw.industry : (userProfile.industry as string) || "Not specified";
  const location = hasRichData
    ? [raw.city, raw.state, raw.country_full_name].filter(Boolean).join(", ")
    : (userProfile.location as string) || "Not specified";
  const url = hasRichData ? raw.linkedin_url : (userProfile.linkedin_url as string) || "Not provided";

  const followerCount = hasRichData ? raw.follower_count : 0;
  const connectionCount = hasRichData ? raw.connection_count : 0;

  const experienceBlock = hasRichData && raw.experiences.length > 0
    ? raw.experiences.map((e, i) => `  ${i + 1}. ${formatExperience(e)}`).join("\n")
    : "Not available";

  const educationBlock = hasRichData && raw.education.length > 0
    ? raw.education.map((e) => `  - ${formatEducation(e)}`).join("\n")
    : "Not available";

  const skillsBlock = hasRichData && raw.skills.length > 0
    ? raw.skills.join(", ")
    : "Not available";

  const certsBlock = hasRichData && raw.certifications.length > 0
    ? raw.certifications.map((c) => `  - ${c.name}${c.authority ? ` (${c.authority})` : ""}`).join("\n")
    : "None";

  const volunteerBlock = hasRichData && raw.volunteer_work.length > 0
    ? raw.volunteer_work.map((v) => `  - ${v.title} at ${v.company}${v.cause ? ` (Cause: ${v.cause})` : ""}`).join("\n")
    : "None";

  const recommendationsBlock = hasRichData && raw.recommendations.length > 0
    ? raw.recommendations.map((r, i) => `  ${i + 1}. "${r}"`).join("\n")
    : "None received";

  const languagesBlock = hasRichData && raw.languages.length > 0
    ? raw.languages.join(", ")
    : "Not specified";

  const interestsBlock = hasRichData && raw.interests.length > 0
    ? raw.interests.join(", ")
    : "Not specified";

  const bannerUrl = hasRichData ? (raw.banner_url || "No banner") : "Not available";
  const photoUrl = hasRichData ? (raw.profile_pic_url || "No photo") : "Not available";

  const recentPostsBlock = hasRichData && raw.recent_posts.length > 0
    ? raw.recent_posts
        .filter((p) => p.text && p.text.length > 20)
        .map(
          (p, i) =>
            `--- Post ${i + 1} ---\n${p.text}\n[Likes: ${p.num_likes || 0} | Comments: ${p.num_comments || 0} | Reposts: ${p.num_reposts || 0}]`
        )
        .join("\n\n")
    : userPosts.length > 0
      ? userPosts.slice(0, 10).map((p, i) => `--- Post ${i + 1} ---\n${p}`).join("\n\n")
      : "No posts available";

  const postCount = hasRichData
    ? raw.recent_posts.filter((p) => p.text && p.text.length > 20).length
    : userPosts.length;

  return `Perform a comprehensive LinkedIn Profile & Content Analysis for this creator.

PROFILE DATA:
- Name: ${name}
- Headline: ${headline}
- About/Summary: ${summary}
- Industry: ${industry}
- Location: ${location}
- URL: ${url}
- Profile Photo: ${photoUrl}
- Banner Image: ${bannerUrl}
- Followers: ${followerCount}
- Connections: ${connectionCount}

EXPERIENCE:
${experienceBlock}

EDUCATION:
${educationBlock}

SKILLS: ${skillsBlock}

CERTIFICATIONS:
${certsBlock}

VOLUNTEERING:
${volunteerBlock}

RECOMMENDATIONS RECEIVED:
${recommendationsBlock}

LANGUAGES: ${languagesBlock}

INTERESTS: ${interestsBlock}

RECENT POSTS (${postCount} available):
${recentPostsBlock}

Analyze this profile like a Buzzli-style deep dive. Score honestly — most profiles score 50-70/100.

Return JSON:
{
  "scorecard": {
    "overall_score": 64,
    "focus_areas": [
      { "name": "Profile Completeness", "current_score": 80, "target_score": 95 },
      { "name": "Content Quality", "current_score": 62, "target_score": 75 },
      { "name": "Thought Leadership", "current_score": 50, "target_score": 80 },
      { "name": "Brand Consistency", "current_score": 65, "target_score": 85 }
    ]
  },
  "headline_analysis": {
    "current_headline": "The actual current headline",
    "whats_working": ["Specific things that work"],
    "gaps": ["Specific problems"],
    "suggested_headlines": [
      "Ready-to-paste headline option 1",
      "Ready-to-paste headline option 2",
      "Ready-to-paste headline option 3"
    ]
  },
  "about_analysis": {
    "whats_working": ["Specific strengths of the About section"],
    "gaps": ["What's missing or hurting them"],
    "updated_summary": "A complete, polished, ready-to-use About section rewrite"
  },
  "content_quality": {
    "score": 62,
    "whats_working": ["Reference actual post content when assessing"],
    "where_it_falls_short": ["Specific weaknesses with evidence from their posts"],
    "key_insight": "One sentence capturing the core issue"
  },
  "thought_leadership": {
    "whats_working": ["Based on their actual expertise and content"],
    "whats_missing": ["What they need to build"],
    "current_level": "e.g., Strong practitioner",
    "target_level": "e.g., Category voice",
    "recommendation": "Specific actionable recommendation"
  },
  "brand_consistency": {
    "current_state": ["Assessment of visual and narrative consistency"],
    "strengths": ["What's consistent and strong"],
    "gaps": ["Where the brand breaks down"],
    "recommendation": "How to fix it"
  },
  "profile_completeness": {
    "photo_assessment": "Assessment of profile photo quality",
    "banner_analysis": {
      "whats_working": ["Banner strengths"],
      "gaps": ["Banner gaps"],
      "suggested_banners": ["Suggested banner text/concepts"]
    },
    "featured_section": "Assessment and recommendations",
    "experience_analysis": {
      "strengths": ["What's strong in their experience entries"],
      "improvements": ["How to improve experience descriptions"]
    }
  }
}

CRITICAL RULES:
- Be brutally honest. Most profiles have significant gaps.
- Every point must be SPECIFIC to this person — never generic advice.
- Scores should be realistic: 40-55 = weak, 55-70 = average, 70-85 = good, 85+ = exceptional
- Suggested headlines must be ready to copy-paste into LinkedIn
- The updated_summary should be a complete, polished About section
- Reference actual content from their posts when assessing content quality
- Reference their actual experience, education, and skills when making recommendations
- If recommendations are few, flag it — 8+ years experience should have 15+ recommendations
- Assess posting frequency from the post dates if available
- Note engagement levels (likes, comments) relative to their follower count
- If data is missing (no posts, no about section), score lower and note it`;
}

export async function runProfileAnalysis(input: {
  userProfile: Record<string, unknown>;
  userPosts: string[];
}): Promise<ProfileDeepAnalysis> {
  return generateJson<ProfileDeepAnalysis>({
    task: "profile-analysis",
    system: PROFILE_ANALYSIS_SYSTEM,
    prompt: buildProfileAnalysisPrompt(input.userProfile, input.userPosts),
  });
}
