"use client";

import { useState, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LinkedInPreview } from "./linkedin-preview";
import { htmlToLinkedInText } from "./unicode-formatter";
import { toast } from "sonner";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  Copy,
  Sparkles,
  Loader2,
} from "lucide-react";

interface LinkedInEditorProps {
  authorName: string;
  authorHeadline: string;
  authorAvatar?: string | null;
  initialContent?: string;
  onSave?: (content: string, plainText: string) => void;
  onGenerate?: () => void;
  generating?: boolean;
}

const MAX_CHARS = 3000;

export function LinkedInEditor({
  authorName,
  authorHeadline,
  authorAvatar,
  initialContent,
  onSave,
  onGenerate,
  generating,
}: LinkedInEditorProps) {
  const [linkedInText, setLinkedInText] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        code: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Underline,
      Placeholder.configure({
        placeholder: "Write your LinkedIn post...",
      }),
    ],
    content: initialContent || "",
    editorProps: {
      attributes: {
        class:
          "prose prose-invert prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-3",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const text = htmlToLinkedInText(html);
      setLinkedInText(text);
    },
  });

  const charCount = linkedInText.length;
  const charPercentage = Math.min((charCount / MAX_CHARS) * 100, 100);

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(linkedInText);
    toast.success("Copied to clipboard — paste it into LinkedIn!");
  }, [linkedInText]);

  const handleSave = useCallback(() => {
    if (onSave && editor) {
      onSave(editor.getHTML(), linkedInText);
    }
  }, [onSave, editor, linkedInText]);

  if (!editor) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Editor */}
      <div className="space-y-3">
        <div className="rounded-lg border border-border bg-card">
          {/* Toolbar */}
          <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
            <Button
              variant={editor.isActive("bold") ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("italic") ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("underline") ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            >
              <UnderlineIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("strike") ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough className="h-4 w-4" />
            </Button>
            <Separator orientation="vertical" className="mx-1 h-5" />
            <Button
              variant={editor.isActive("bulletList") ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {/* Editor area */}
          <EditorContent editor={editor} />

          {/* Bottom bar */}
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            <div className="flex items-center gap-3">
              <span
                className={`text-xs ${
                  charCount > MAX_CHARS
                    ? "text-destructive"
                    : charCount > MAX_CHARS * 0.9
                    ? "text-amber-400"
                    : "text-muted-foreground"
                }`}
              >
                {charCount}/{MAX_CHARS}
              </span>
              <div className="h-1.5 w-20 rounded-full bg-muted">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    charCount > MAX_CHARS
                      ? "bg-destructive"
                      : charCount > MAX_CHARS * 0.9
                      ? "bg-amber-400"
                      : "bg-primary"
                  }`}
                  style={{ width: `${charPercentage}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onGenerate && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onGenerate}
                  disabled={generating}
                >
                  {generating ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  AI Write
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy
              </Button>
              {onSave && (
                <Button size="sm" onClick={handleSave}>
                  Save Draft
                </Button>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Bold and italic text will be converted to LinkedIn-compatible Unicode formatting when copied.
        </p>
      </div>

      {/* Preview */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            Preview
          </Badge>
          <span className="text-xs text-muted-foreground">
            How it will look on LinkedIn
          </span>
        </div>
        <LinkedInPreview
          content={linkedInText || "Start typing to see preview..."}
          authorName={authorName}
          authorHeadline={authorHeadline}
          authorAvatar={authorAvatar}
        />
      </div>
    </div>
  );
}
