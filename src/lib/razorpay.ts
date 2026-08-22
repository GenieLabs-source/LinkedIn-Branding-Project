import Razorpay from "razorpay";

function createClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

let _client: Razorpay | null = null;

export function getRazorpay(): Razorpay {
  if (!_client) _client = createClient();
  if (!_client) throw new Error("Razorpay keys not configured");
  return _client;
}

export const PLANS = {
  free: {
    name: "Free",
    razorpayPlanId: null,
    limits: {
      pipelines: 1,
      posts: 5,
      images: 0,
      videos: 0,
      competitors: 1,
    },
  },
  creator: {
    name: "Creator",
    razorpayPlanId: process.env.RAZORPAY_CREATOR_PLAN_ID || null,
    limits: {
      pipelines: 2,
      posts: 30,
      images: 20,
      videos: 0,
      competitors: 5,
    },
  },
  pro: {
    name: "Pro",
    razorpayPlanId: process.env.RAZORPAY_PRO_PLAN_ID || null,
    limits: {
      pipelines: 4,
      posts: 100,
      images: 60,
      videos: 10,
      competitors: 15,
    },
  },
  scale: {
    name: "Scale",
    razorpayPlanId: process.env.RAZORPAY_SCALE_PLAN_ID || null,
    limits: {
      pipelines: -1,
      posts: -1,
      images: -1,
      videos: -1,
      competitors: -1,
    },
  },
} as const;

export type PlanId = keyof typeof PLANS;
