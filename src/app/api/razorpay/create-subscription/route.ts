import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getRazorpay, PLANS, type PlanId } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { planId, yearly } = (await req.json()) as {
    planId: PlanId;
    yearly: boolean;
  };

  if (!planId || !(planId in PLANS) || planId === "free") {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const plan = PLANS[planId];
  if (!plan.razorpayPlanId) {
    return NextResponse.json(
      { error: "Plan not configured in Razorpay" },
      { status: 400 }
    );
  }

  const subscription = await getRazorpay().subscriptions.create({
    plan_id: plan.razorpayPlanId,
    quantity: 1,
    total_count: yearly ? 12 : 1,
    customer_notify: 1,
    notes: {
      product: "content-engine",
      supabase_user_id: user.id,
      plan_id: planId,
      billing_cycle: yearly ? "yearly" : "monthly",
    },
  }) as { id: string; plan?: { item?: { amount?: number; currency?: string } } };

  return NextResponse.json({
    subscriptionId: subscription.id,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    amount: subscription.plan?.item?.amount,
    currency: subscription.plan?.item?.currency || "INR",
    name: "ContentEngine",
    description: `${plan.name} Plan — ${yearly ? "Yearly" : "Monthly"}`,
    prefill: {
      name: user.user_metadata?.full_name || "",
      email: user.email || "",
    },
  });
}
