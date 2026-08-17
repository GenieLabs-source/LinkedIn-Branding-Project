import type { PostFormat } from "@/types";

// ---------------------------------------------------------------------------
// Visual Agent — Layer 4a
//
// Generates visual assets via fal.ai:
//   - Flux 2 (fal-ai/flux/schnell)       → post images
//   - Seedream 3.0 (fal-ai/seedream-v3)   → banners / professional graphics
//   - Wan 2.1 (fal-ai/wan/v2.1/i2v/720p)  → short-form video (reels)
//
// Carousel slides use server-side Satori (already in the codebase).
// ---------------------------------------------------------------------------

const FAL_BASE = "https://queue.fal.run";

interface FalQueueResponse {
  request_id: string;
  status: string;
}

interface FalStatusResponse {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  response_url?: string;
}

interface FalImageResult {
  images: Array<{ url: string; content_type: string }>;
}

interface FalVideoResult {
  video: { url: string; content_type: string };
}

function getFalKey(): string {
  const key = process.env.FAL_KEY;
  if (!key || key.startsWith("placeholder")) {
    throw new Error("FAL_KEY not configured — add your fal.ai API key to .env.local");
  }
  return key;
}

async function falSubmit(
  modelId: string,
  input: Record<string, unknown>
): Promise<string> {
  const res = await fetch(`${FAL_BASE}/${modelId}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${getFalKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`fal.ai submit failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as FalQueueResponse;
  return data.request_id;
}

async function falPoll<T>(modelId: string, requestId: string): Promise<T> {
  const statusUrl = `${FAL_BASE}/${modelId}/requests/${requestId}/status`;
  const resultUrl = `${FAL_BASE}/${modelId}/requests/${requestId}`;

  for (let attempt = 0; attempt < 120; attempt++) {
    const statusRes = await fetch(statusUrl, {
      headers: { Authorization: `Key ${getFalKey()}` },
    });

    if (!statusRes.ok) {
      throw new Error(`fal.ai status check failed (${statusRes.status})`);
    }

    const status = (await statusRes.json()) as FalStatusResponse;

    if (status.status === "COMPLETED") {
      const resultRes = await fetch(status.response_url || resultUrl, {
        headers: { Authorization: `Key ${getFalKey()}` },
      });
      return (await resultRes.json()) as T;
    }

    if (status.status === "FAILED") {
      throw new Error("fal.ai generation failed");
    }

    await new Promise((r) => setTimeout(r, 2000));
  }

  throw new Error("fal.ai generation timed out after 4 minutes");
}

// ---------------------------------------------------------------------------
// Image generation — Flux 2 Schnell (fast, high quality)
// ---------------------------------------------------------------------------

export interface GenerateImageOptions {
  prompt: string;
  aspectRatio?: "square" | "landscape" | "portrait";
  style?: "professional" | "illustrative" | "photographic";
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  model: string;
}

export async function generatePostImage(
  options: GenerateImageOptions
): Promise<GeneratedImage> {
  const sizeMap = {
    square: { width: 1024, height: 1024 },
    landscape: { width: 1344, height: 768 },
    portrait: { width: 768, height: 1344 },
  };

  const size = sizeMap[options.aspectRatio || "landscape"];

  const enhancedPrompt = buildImagePrompt(options.prompt, options.style);

  const requestId = await falSubmit("fal-ai/flux/schnell", {
    prompt: enhancedPrompt,
    image_size: { width: size.width, height: size.height },
    num_images: 1,
    enable_safety_checker: true,
  });

  const result = await falPoll<FalImageResult>(
    "fal-ai/flux/schnell",
    requestId
  );

  return {
    url: result.images[0].url,
    prompt: enhancedPrompt,
    model: "flux-2-schnell",
  };
}

// ---------------------------------------------------------------------------
// Banner generation — Seedream 3.0 (text-in-image, professional)
// ---------------------------------------------------------------------------

export async function generateBanner(
  prompt: string,
  headline?: string
): Promise<GeneratedImage> {
  const bannerPrompt = headline
    ? `Professional LinkedIn banner image. ${prompt}. Include stylized text: "${headline}". Clean, modern design with strong typography.`
    : `Professional LinkedIn banner image. ${prompt}. Clean, modern, minimal design.`;

  const requestId = await falSubmit("fal-ai/seedream-v3", {
    prompt: bannerPrompt,
    image_size: { width: 1584, height: 396 },
    num_images: 1,
  });

  const result = await falPoll<FalImageResult>(
    "fal-ai/seedream-v3",
    requestId
  );

  return {
    url: result.images[0].url,
    prompt: bannerPrompt,
    model: "seedream-v3",
  };
}

// ---------------------------------------------------------------------------
// Video generation — Wan 2.1 (image-to-video for reels)
// ---------------------------------------------------------------------------

export interface GeneratedVideo {
  url: string;
  prompt: string;
  model: string;
  thumbnailUrl?: string;
}

export async function generateReel(
  imageUrl: string,
  motionPrompt: string
): Promise<GeneratedVideo> {
  const requestId = await falSubmit("fal-ai/wan/v2.1/i2v/720p", {
    image_url: imageUrl,
    prompt: motionPrompt,
    num_frames: 81,
    fps: 16,
    enable_safety_checker: true,
  });

  const result = await falPoll<FalVideoResult>(
    "fal-ai/wan/v2.1/i2v/720p",
    requestId
  );

  return {
    url: result.video.url,
    prompt: motionPrompt,
    model: "wan-2.1-i2v",
    thumbnailUrl: imageUrl,
  };
}

// ---------------------------------------------------------------------------
// Text-to-video — Wan 2.1 (direct text to video, no seed image)
// ---------------------------------------------------------------------------

export async function generateVideoFromText(
  prompt: string
): Promise<GeneratedVideo> {
  const requestId = await falSubmit("fal-ai/wan/v2.1/t2v/720p", {
    prompt,
    num_frames: 81,
    fps: 16,
    enable_safety_checker: true,
  });

  const result = await falPoll<FalVideoResult>(
    "fal-ai/wan/v2.1/t2v/720p",
    requestId
  );

  return {
    url: result.video.url,
    prompt,
    model: "wan-2.1-t2v",
  };
}

// ---------------------------------------------------------------------------
// Orchestrator — pick the right generation based on post format
// ---------------------------------------------------------------------------

export interface CarouselSlideVisual {
  slideIndex: number;
  headline: string;
  body: string;
  imageUrl?: string;
}

export interface VisualGenerationResult {
  imageUrl?: string;
  videoUrl?: string;
  bannerUrl?: string;
  carouselSlides?: CarouselSlideVisual[];
  model: string;
  prompt: string;
}

export async function generateVisualForPost(
  format: PostFormat,
  imageDescription: string | null,
  reelScript?: string
): Promise<VisualGenerationResult | null> {
  if (!imageDescription && !reelScript) return null;

  switch (format) {
    case "image": {
      if (!imageDescription) return null;
      const img = await generatePostImage({
        prompt: imageDescription,
        aspectRatio: "landscape",
        style: "professional",
      });
      return { imageUrl: img.url, model: img.model, prompt: img.prompt };
    }

    case "reel": {
      if (!imageDescription) return null;

      const thumbnail = await generatePostImage({
        prompt: imageDescription,
        aspectRatio: "portrait",
        style: "photographic",
      });

      const video = await generateReel(
        thumbnail.url,
        reelScript || `Smooth cinematic motion. ${imageDescription}`
      );

      return {
        imageUrl: thumbnail.url,
        videoUrl: video.url,
        model: video.model,
        prompt: video.prompt,
      };
    }

    case "carousel": {
      if (!imageDescription) return null;
      const coverImg = await generatePostImage({
        prompt: imageDescription,
        aspectRatio: "square",
        style: "professional",
      });
      return {
        imageUrl: coverImg.url,
        model: coverImg.model,
        prompt: coverImg.prompt,
      };
    }

    case "text":
    case "article":
    case "poll":
    default:
      if (imageDescription) {
        const img = await generatePostImage({
          prompt: imageDescription,
          aspectRatio: "landscape",
          style: "professional",
        });
        return { imageUrl: img.url, model: img.model, prompt: img.prompt };
      }
      return null;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildImagePrompt(description: string, style?: string): string {
  const stylePrefix =
    style === "illustrative"
      ? "Digital illustration, clean vector style. "
      : style === "photographic"
        ? "Professional photograph, high resolution, natural lighting. "
        : "Clean professional graphic, modern design, suitable for LinkedIn. ";

  return `${stylePrefix}${description}. No text overlays, no watermarks.`;
}
