"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Zap, CheckCircle2 } from "lucide-react";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  async function handleGoogleSignup() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/callback` },
    });
    if (error) setError(error.message);
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4" style={{ background: "#F4F5FA" }}>
        <div
          className="w-full max-w-[420px] rounded-xl bg-white p-8 shadow-lg"
          style={{ boxShadow: "0 4px 18px rgba(58, 53, 65, 0.06)", border: "1px solid rgba(58, 53, 65, 0.08)" }}
        >
          <div className="flex flex-col items-center py-4 text-center">
            <div
              className="mb-5 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: "rgba(86, 202, 0, 0.08)" }}
            >
              <CheckCircle2 className="h-7 w-7" style={{ color: "#56CA00" }} />
            </div>
            <h2 className="mb-2 text-xl font-semibold" style={{ color: "#3A3541DE" }}>
              Check your email
            </h2>
            <p className="text-sm" style={{ color: "#3A3541AD" }}>
              We&apos;ve sent a confirmation link to{" "}
              <strong style={{ color: "#3A3541DE" }}>{email}</strong>.
              Click the link to activate your account.
            </p>
            <Link
              href="/login"
              className="mt-6 text-sm font-medium hover:underline"
              style={{ color: "#8C57FF" }}
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen" style={{ background: "#F4F5FA" }}>
      {/* Left — branding panel */}
      <div className="hidden lg:flex lg:w-[55%] items-center justify-center relative overflow-hidden" style={{ background: "#F4F5FA" }}>
        <div className="relative z-10 text-center max-w-md px-8">
          <div className="mb-8 flex items-center justify-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{ background: "#8C57FF", boxShadow: "0 4px 14px rgba(140, 87, 255, 0.35)" }}
            >
              <Zap className="h-7 w-7 text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-3" style={{ color: "#3A3541" }}>ContentEngine</h2>
          <p className="text-base" style={{ color: "#3A3541AD" }}>
            Join thousands of creators building their LinkedIn authority with AI-powered strategy and content generation.
          </p>

          {/* Stats */}
          <div className="mt-12 flex justify-center gap-4">
            <div
              className="rounded-xl bg-white p-4 shadow-lg"
              style={{ boxShadow: "0 4px 18px rgba(58, 53, 65, 0.08)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "#8C57FF" }}>6</div>
              <div className="text-xs mt-1" style={{ color: "#3A354180" }}>AI Agents</div>
            </div>
            <div
              className="rounded-xl bg-white p-4 shadow-lg"
              style={{ boxShadow: "0 4px 18px rgba(58, 53, 65, 0.08)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "#56CA00" }}>7+</div>
              <div className="text-xs mt-1" style={{ color: "#3A354180" }}>Free Tools</div>
            </div>
            <div
              className="rounded-xl bg-white p-4 shadow-lg"
              style={{ boxShadow: "0 4px 18px rgba(58, 53, 65, 0.08)" }}
            >
              <div className="text-2xl font-bold" style={{ color: "#16B1FF" }}>5</div>
              <div className="text-xs mt-1" style={{ color: "#3A354180" }}>Platforms</div>
            </div>
          </div>
        </div>

        <div
          className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full opacity-30 blur-[100px]"
          style={{ background: "#8C57FF" }}
        />
        <div
          className="absolute -top-10 -right-10 h-48 w-48 rounded-full opacity-20 blur-[80px]"
          style={{ background: "#56CA00" }}
        />
      </div>

      {/* Right — signup form */}
      <div className="flex flex-1 items-center justify-center px-6 lg:w-[45%]">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ background: "#8C57FF" }}
            >
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-semibold" style={{ color: "#3A3541DE" }}>ContentEngine</span>
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-semibold mb-1.5" style={{ color: "#3A3541DE" }}>
            Adventure starts here 🚀
          </h1>
          <p className="text-sm mb-8" style={{ color: "#3A3541AD" }}>
            Create your account and start building your LinkedIn strategy
          </p>

          {/* Form */}
          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium" style={{ color: "#3A3541DE" }}>
                Full name
              </Label>
              <Input
                id="name"
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="h-10 rounded-lg text-sm bg-white"
                style={{
                  borderColor: "rgba(58, 53, 65, 0.22)",
                  color: "#3A3541DE",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium" style={{ color: "#3A3541DE" }}>
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 rounded-lg text-sm bg-white"
                style={{
                  borderColor: "rgba(58, 53, 65, 0.22)",
                  color: "#3A3541DE",
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium" style={{ color: "#3A3541DE" }}>
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="h-10 rounded-lg text-sm bg-white"
                style={{
                  borderColor: "rgba(58, 53, 65, 0.22)",
                  color: "#3A3541DE",
                }}
              />
            </div>

            {error && (
              <div
                className="rounded-lg px-3 py-2 text-sm"
                style={{ background: "rgba(255, 76, 81, 0.08)", color: "#FF4C51" }}
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 rounded-lg text-sm font-medium text-white shadow-lg"
              disabled={loading}
              style={{
                background: "#8C57FF",
                boxShadow: "0 2px 6px 0 rgba(140, 87, 255, 0.48)",
              }}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create account
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: "1px solid rgba(58, 53, 65, 0.12)" }} />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="px-3 text-[11px] tracking-wider" style={{ background: "#F4F5FA", color: "#3A354180" }}>
                or
              </span>
            </div>
          </div>

          {/* Google */}
          <Button
            variant="outline"
            className="w-full h-10 rounded-lg text-sm font-medium bg-white"
            onClick={handleGoogleSignup}
            style={{
              borderColor: "rgba(58, 53, 65, 0.22)",
              color: "#3A3541AD",
            }}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </Button>

          {/* Footer link */}
          <p className="mt-6 text-center text-sm" style={{ color: "#3A3541AD" }}>
            Already have an account?{" "}
            <Link href="/login" className="font-medium hover:underline" style={{ color: "#8C57FF" }}>
              Sign in instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
