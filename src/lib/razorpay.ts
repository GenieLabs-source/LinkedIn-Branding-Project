import Razorpay from "razorpay";

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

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
