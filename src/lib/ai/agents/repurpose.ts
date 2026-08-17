import { generateJson } from "../router";
import type { VoiceProfile } from "@/types";

// ---------------------------------------------------------------------------
// Repurpose Agent — Layer 4b
//
// Takes an approved LinkedIn post and converts to other platforms:
//   1. Twitter/X thread (280 char chunks)
//   2. Instagram caption + image prompt
//   3. Newsletter paragraph
//   4. Carousel script (5-7 slides)
// ---------------------------------------------------------------------------

const REPURPOSE_SYSTEM = `You are a multi-platform content strategist.
Convert a LinkedIn post into other platform formats while preserving the core message and voice.
Each platform has different conventions — adapt accordingly.
Return valid JSON only.`;

function buildRepurposePrompt(
  linkedinPost: string,
  voiceProfile: VoiceProfile
): string {
  return `Repurpose this LinkedIn post for other platforms.

ORIGINAL LINKEDIN POST:
${linkedinPost}

VOICE PROFILE:
- Tone: ${voiceProfile.tone}
- Emoji usage: ${voiceProfile.emoji_usage}

Return JSON:
{
  "twitter_thread": {
    "tweets": ["Tweet 1 (max 280 chars)", "Tweet 2...", "Last tweet with CTA"],
    "thread_hook": "The opening tweet that makes people click 'Show thread'"
  },
  "instagram_caption": {
    "text": "Instagram-optimized version (more casual, emoji-friendly, 2200 char max)",
    "hashtags": ["10-15 relevant Instagram hashtags"],
    "image_prompt": "Description of an image that would work on Instagram for this content"
  },
  "newsletter_paragraph": {
    "subject_line": "Email subject line (max 60 chars, curiosity-driven)",
    "preview_text": "Preview text shown in inbox (max 90 chars)",
    "body": "Newsletter version — more conversational, longer form, includes a personal angle"
  },
  "carousel_script": {
    "slides": [
      { "headline": "Cover slide hook (max 8 words)", "body": "" },
      { "headline": "Slide 2 header", "body": "Supporting point (max 30 words)" },
      { "headline": "Slide 3 header", "body": "Supporting point" },
      { "headline": "Slide 4 header", "body": "Supporting point" },
      { "headline": "Slide 5 header", "body": "Supporting point" },
      { "headline": "CTA slide", "body": "Follow for more / Save this post" }
    ]
  }
}

Rules:
- Twitter: break into logical chunks, each under 280 chars. Thread should work if someone only reads tweet 1.
- Instagram: more visual language, emojis OK, use line breaks for readability
- Newsletter: conversational, add a personal angle not in the LinkedIn post, make the reader feel like an insider
- Carousel: each slide must stand alone visually. Headlines are the main content, body is supporting.`;
}

export interface RepurposeOutput {
  twitter_thread: {
    tweets: string[];
    thread_hook: string;
  };
  instagram_caption: {
    text: string;
    hashtags: string[];
    image_prompt: string;
  };
  newsletter_paragraph: {
    subject_line: string;
    preview_text: string;
    body: string;
  };
  carousel_script: {
    slides: Array<{ headline: string; body: string }>;
  };
}

export async function repurposePost(
  linkedinPost: string,
  voiceProfile: VoiceProfile
): Promise<RepurposeOutput> {
  return generateJson<RepurposeOutput>({
    task: "repurpose",
    system: REPURPOSE_SYSTEM,
    prompt: buildRepurposePrompt(linkedinPost, voiceProfile),
  });
}
