import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StrategyDashboard } from "@/components/strategy/strategy-dashboard";

export default async function StrategyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile?.onboarding_completed) {
    redirect("/strategy/onboarding");
  }

  return <StrategyDashboard profile={profile} />;
}
