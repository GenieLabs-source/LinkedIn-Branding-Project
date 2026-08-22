import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function verifySignature(body: string, signature: string): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!signature || !verifySignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);
  const eventType = event.event;
  const payload = event.payload;

  const notes =
    payload.subscription?.entity?.notes ||
    payload.payment?.entity?.notes ||
    {};
  if (notes.product !== "content-engine") {
    return NextResponse.json({ status: "skipped — not content-engine" });
  }

  switch (eventType) {
    case "subscription.activated":
    case "subscription.charged": {
      const subscription = payload.subscription?.entity;
      if (!subscription) break;

      const planId = subscription.notes?.plan_id || "creator";
      const userId = subscription.notes?.supabase_user_id;
      if (!userId) break;

      await supabaseAdmin
        .from("profiles")
        .update({
          razorpay_subscription_id: subscription.id,
          subscription_plan: planId,
          subscription_status: "active",
        })
        .eq("id", userId);
      break;
    }

    case "subscription.pending": {
      const subscription = payload.subscription?.entity;
      if (!subscription) break;

      const userId = subscription.notes?.supabase_user_id;
      if (!userId) break;

      await supabaseAdmin
        .from("profiles")
        .update({ subscription_status: "pending" })
        .eq("id", userId);
      break;
    }

    case "subscription.halted":
    case "subscription.cancelled": {
      const subscription = payload.subscription?.entity;
      if (!subscription) break;

      const userId = subscription.notes?.supabase_user_id;
      if (!userId) break;

      await supabaseAdmin
        .from("profiles")
        .update({
          subscription_plan: "free",
          subscription_status: "inactive",
        })
        .eq("id", userId);
      break;
    }

    case "payment.failed": {
      const payment = payload.payment?.entity;
      if (!payment) break;

      const userId = payment.notes?.supabase_user_id;
      if (!userId) break;

      await supabaseAdmin
        .from("profiles")
        .update({ subscription_status: "past_due" })
        .eq("id", userId);
      break;
    }
  }

  return NextResponse.json({ status: "ok" });
}
