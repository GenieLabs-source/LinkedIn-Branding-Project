"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkedInPreview } from "@/components/editor/linkedin-preview";
import { Eye, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PostPreviewPage() {
  const [text, setText] = useState("");
  const [name, setName] = useState("Your Name");
  const [headline, setHeadline] = useState("Your Headline");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link
        href="/tools"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All Tools
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Eye className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">LinkedIn Post Preview</h1>
        </div>
        <p className="text-muted-foreground">
          See exactly how your post will look in the LinkedIn feed before
          publishing.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Your name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Your headline</Label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Your Headline"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Post text</Label>
            <Textarea
              placeholder="Paste your post text here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              className="text-base"
            />
          </div>
        </div>

        <div>
          <Label className="text-xs mb-2 block">Preview</Label>
          <LinkedInPreview
            content={text || "Start typing to see your post preview..."}
            authorName={name}
            authorHeadline={headline}
          />
        </div>
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Want AI to write and optimize your posts?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
