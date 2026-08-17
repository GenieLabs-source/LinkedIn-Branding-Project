"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, Save, CheckCircle2, Link2, Unlink, CreditCard, ArrowRight } from "lucide-react";

export default function SettingsPage() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [linkedinPersonUrn, setLinkedinPersonUrn] = useState<string | null>(null);
  const [tokenExpiry, setTokenExpiry] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const connected = searchParams.get("linkedin_connected");
    const error = searchParams.get("linkedin_error");
    if (connected === "true") toast.success("LinkedIn connected successfully!");
    if (error) toast.error(`LinkedIn error: ${error}`);
  }, [searchParams]);

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profile) {
        setFullName(profile.full_name ?? "");
        setLinkedinUrl(profile.linkedin_url ?? "");
        setLinkedinConnected(!!profile.linkedin_access_token);
        setLinkedinPersonUrn(profile.linkedin_person_urn ?? null);
        setTokenExpiry(profile.linkedin_token_expires_at ?? null);
      }
    }
    loadProfile();
  }, [supabase]);

  async function handleSave() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, linkedin_url: linkedinUrl })
      .eq("id", user.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Settings saved");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, connections, and billing
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="linkedin">LinkedIn URL</Label>
            <Input
              id="linkedin"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
          </div>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            LinkedIn Connection
          </CardTitle>
          <CardDescription>
            Connect your LinkedIn account to enable auto-posting
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {linkedinConnected ? (
            <>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span className="font-medium text-green-500">Connected</span>
                {linkedinPersonUrn && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    URN: {linkedinPersonUrn}
                  </Badge>
                )}
              </div>
              {tokenExpiry && (
                <p className="text-xs text-muted-foreground">
                  Token expires:{" "}
                  {new Date(tokenExpiry).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              )}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => (window.location.href = "/api/linkedin")}
                >
                  <Link2 className="mr-2 h-4 w-4" />
                  Reconnect
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return;
                    await supabase
                      .from("profiles")
                      .update({
                        linkedin_access_token: null,
                        linkedin_refresh_token: null,
                        linkedin_token_expires_at: null,
                        linkedin_person_urn: null,
                      })
                      .eq("id", user.id);
                    setLinkedinConnected(false);
                    setLinkedinPersonUrn(null);
                    setTokenExpiry(null);
                    toast.success("LinkedIn disconnected");
                  }}
                >
                  <Unlink className="mr-2 h-4 w-4" />
                  Disconnect
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Connect your LinkedIn to auto-publish posts, pull your profile
                data, and schedule content directly from ContentEngine.
              </p>
              <Button
                onClick={() => (window.location.href = "/api/linkedin")}
              >
                <Link2 className="mr-2 h-4 w-4" />
                Connect LinkedIn
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Plan & Billing
          </CardTitle>
          <CardDescription>
            Manage your subscription and view pricing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Current Plan: Free</p>
              <p className="text-xs text-muted-foreground">
                5 AI posts per month, 1 strategy run
              </p>
            </div>
            <Link href="/settings/pricing">
              <Button variant="outline" size="sm">
                View Plans
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
