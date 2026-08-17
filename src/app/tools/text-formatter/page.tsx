"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Smile,
  Undo2,
  Redo2,
  Eraser,
  List,
  ListOrdered,
  ArrowLeft,
  Copy,
  Calendar,
  Send,
  Smartphone,
  Monitor,
} from "lucide-react";
import Link from "next/link";
import {
  toUnicodeBold,
  toUnicodeItalic,
  toUnicodeBoldItalic,
} from "@/components/editor/unicode-formatter";

export default function TextFormatterPage() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [previewText, setPreviewText] = useState("");
  const [previewMode, setPreviewMode] = useState<"mobile" | "desktop">("desktop");
  const [charCount, setCharCount] = useState(0);

  const updatePreview = useCallback(() => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    const converted = htmlToLinkedIn(html);
    setPreviewText(converted);
    setCharCount(converted.length);
  }, []);

  function execCmd(command: string, value?: string) {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updatePreview();
  }

  function clearFormatting() {
    document.execCommand("removeFormat", false);
    editorRef.current?.focus();
    updatePreview();
  }

  function insertEmoji() {
    const emojis = ["👋", "🚀", "💡", "🔥", "✅", "💪", "🎯", "📈", "⚡", "🏆", "💎", "🌟", "📌", "🤝", "❤️", "👇"];
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    document.execCommand("insertText", false, emoji);
    editorRef.current?.focus();
    updatePreview();
  }

  function copyText() {
    if (!previewText) return;
    navigator.clipboard.writeText(previewText);
    toast.success("Copied to clipboard!");
  }

  function htmlToLinkedIn(html: string): string {
    const div = document.createElement("div");
    div.innerHTML = html;

    function processNode(node: Node): string {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent || "";
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return "";

      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();
      let inner = "";
      el.childNodes.forEach((child) => {
        inner += processNode(child);
      });

      const isBold = tag === "strong" || tag === "b" || (tag === "span" && (el.style.fontWeight === "bold" || parseInt(el.style.fontWeight) >= 700));
      const isItalic = tag === "em" || tag === "i" || (tag === "span" && el.style.fontStyle === "italic");
      const isStrike = tag === "s" || tag === "del" || tag === "strike" || (tag === "span" && el.style.textDecoration?.includes("line-through"));

      if (isBold && isItalic) return toUnicodeBoldItalic(inner);
      if (isBold) {
        const hasItalicChild = el.querySelector("em, i");
        if (hasItalicChild) return inner;
        return toUnicodeBold(inner);
      }
      if (isItalic) {
        const parent = el.parentElement;
        if (parent && (parent.tagName === "STRONG" || parent.tagName === "B")) {
          return toUnicodeBoldItalic(inner);
        }
        return toUnicodeItalic(inner);
      }
      if (isStrike) return [...inner].map((c) => c + "̶").join("");
      if (tag === "u") return inner;
      if (tag === "p" || tag === "div") return inner + "\n";
      if (tag === "br") return "\n";
      if (tag === "li") return "• " + inner + "\n";
      if (tag === "ul" || tag === "ol") return inner;
      return inner;
    }

    let result = "";
    div.childNodes.forEach((child) => {
      result += processNode(child);
    });
    return result.replace(/\n{3,}/g, "\n\n").trim();
  }

  const toolbarButtons = [
    { icon: Bold, action: () => execCmd("bold"), title: "Bold" },
    { icon: Italic, action: () => execCmd("italic"), title: "Italic" },
    { icon: Underline, action: () => execCmd("underline"), title: "Underline" },
    { icon: Strikethrough, action: () => execCmd("strikeThrough"), title: "Strikethrough" },
    { type: "divider" as const },
    { icon: Smile, action: insertEmoji, title: "Insert Emoji" },
    { type: "divider" as const },
    { icon: Undo2, action: () => execCmd("undo"), title: "Undo" },
    { icon: Redo2, action: () => execCmd("redo"), title: "Redo" },
    { icon: Eraser, action: clearFormatting, title: "Clear Formatting" },
    { type: "divider" as const },
    { icon: List, action: () => execCmd("insertUnorderedList"), title: "Bullet List" },
    { icon: ListOrdered, action: () => execCmd("insertOrderedList"), title: "Numbered List" },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#F4F5FA" }}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Back link */}
        <Link
          href="/tools"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{ color: "#3A3541AD" }}
        >
          <ArrowLeft className="h-4 w-4" />
          All Tools
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold" style={{ color: "#8C57FF" }}>
            LinkedIn Text Formatter
          </h1>
          <p className="mt-2 text-base" style={{ color: "#3A3541AD" }}>
            Easily format the text of your LinkedIn post with bold, italic,
            underlined and more for free.
          </p>
        </div>

        {/* Editor + Preview */}
        <div
          className="rounded-xl bg-white overflow-hidden"
          style={{ border: "1px solid rgba(58, 53, 65, 0.1)", boxShadow: "0 2px 12px rgba(58, 53, 65, 0.06)" }}
        >
          <div className="grid lg:grid-cols-2">
            {/* Left — Editor */}
            <div className="flex flex-col" style={{ borderRight: "1px solid rgba(58, 53, 65, 0.08)" }}>
              {/* Toolbar */}
              <div
                className="flex items-center gap-0.5 px-3 py-2 flex-wrap"
                style={{ borderBottom: "1px solid rgba(58, 53, 65, 0.08)" }}
              >
                {toolbarButtons.map((btn, i) => {
                  if ("type" in btn && btn.type === "divider") {
                    return (
                      <div
                        key={`div-${i}`}
                        className="mx-1 h-6 w-px"
                        style={{ background: "rgba(58, 53, 65, 0.12)" }}
                      />
                    );
                  }
                  const Icon = btn.icon!;
                  return (
                    <button
                      key={btn.title}
                      onClick={btn.action}
                      title={btn.title}
                      className="flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-black/[0.05]"
                      style={{ color: "#3A3541AD" }}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </button>
                  );
                })}
              </div>

              {/* Content editable area */}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={updatePreview}
                onPaste={(e) => {
                  e.preventDefault();
                  const text = e.clipboardData.getData("text/plain");
                  document.execCommand("insertText", false, text);
                  updatePreview();
                }}
                className="flex-1 min-h-[350px] p-5 text-sm leading-relaxed outline-none"
                style={{ color: "#3A3541DE" }}
                data-placeholder="Start typing your LinkedIn post here..."
              />

              {/* Bottom bar with buttons */}
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{ borderTop: "1px solid rgba(58, 53, 65, 0.08)" }}
              >
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyText}
                    disabled={!previewText}
                    className="rounded-lg text-sm font-medium h-9 px-4"
                    style={{ borderColor: "rgba(58, 53, 65, 0.2)", color: "#3A3541AD" }}
                  >
                    <Copy className="mr-1.5 h-3.5 w-3.5" />
                    Copy text
                  </Button>
                  <Link href="/signup">
                    <Button
                      size="sm"
                      className="rounded-lg text-sm font-medium h-9 px-4 text-white"
                      style={{ background: "#FF9F43" }}
                    >
                      <Calendar className="mr-1.5 h-3.5 w-3.5" />
                      Schedule
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button
                      size="sm"
                      className="rounded-lg text-sm font-medium h-9 px-4 text-white"
                      style={{ background: "#2196F3" }}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      Post now
                    </Button>
                  </Link>
                </div>
                <span className="text-xs" style={{ color: "#3A354180" }}>
                  {charCount} characters
                </span>
              </div>
            </div>

            {/* Right — Preview */}
            <div className="flex flex-col" style={{ background: "#F8F9FA" }}>
              {/* Preview header */}
              <div
                className="flex items-center justify-between px-5 py-3"
                style={{ borderBottom: "1px solid rgba(58, 53, 65, 0.08)" }}
              >
                <span className="text-sm font-semibold" style={{ color: "#3A3541DE" }}>
                  Post Preview
                </span>
                <div className="flex items-center gap-1 rounded-lg p-0.5" style={{ background: "rgba(58, 53, 65, 0.06)" }}>
                  <button
                    onClick={() => setPreviewMode("mobile")}
                    className="flex h-7 w-7 items-center justify-center rounded-md transition-colors"
                    style={{
                      background: previewMode === "mobile" ? "white" : "transparent",
                      color: previewMode === "mobile" ? "#3A3541DE" : "#3A354180",
                      boxShadow: previewMode === "mobile" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                    }}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setPreviewMode("desktop")}
                    className="flex h-7 w-7 items-center justify-center rounded-md transition-colors"
                    style={{
                      background: previewMode === "desktop" ? "white" : "transparent",
                      color: previewMode === "desktop" ? "#3A3541DE" : "#3A354180",
                      boxShadow: previewMode === "desktop" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                    }}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* LinkedIn preview card */}
              <div className="flex-1 p-5 flex items-start justify-center">
                <div
                  className="w-full rounded-lg bg-white overflow-hidden"
                  style={{
                    maxWidth: previewMode === "mobile" ? "340px" : "100%",
                    border: "1px solid rgba(0, 0, 0, 0.08)",
                    boxShadow: "0 1px 4px rgba(0, 0, 0, 0.05)",
                  }}
                >
                  {/* Author */}
                  <div className="flex items-center gap-3 px-4 pt-4 pb-2">
                    <div
                      className="h-12 w-12 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                      style={{ background: "#8C57FF" }}
                    >
                      CE
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold" style={{ color: "#000000E6" }}>Your Name</p>
                      <p className="text-xs truncate" style={{ color: "rgba(0,0,0,0.6)" }}>
                        Your headline goes here
                      </p>
                      <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>
                        Just now · 🌐
                      </p>
                    </div>
                  </div>

                  {/* Post body */}
                  <div className="px-4 py-2">
                    {previewText ? (
                      <div className="text-sm leading-relaxed whitespace-pre-wrap break-words" style={{ color: "#000000E6" }}>
                        {previewText.length > 300 ? (
                          <>
                            {previewText.slice(0, 300)}
                            <span className="cursor-pointer font-medium" style={{ color: "rgba(0,0,0,0.6)" }}>
                              ...more
                            </span>
                          </>
                        ) : (
                          previewText
                        )}
                      </div>
                    ) : (
                      <p className="text-sm italic" style={{ color: "rgba(0,0,0,0.3)" }}>
                        Start typing to see your preview...
                      </p>
                    )}
                  </div>

                  {/* Engagement */}
                  <div className="px-4 py-2 flex items-center justify-between text-xs" style={{ color: "rgba(0,0,0,0.5)" }}>
                    <div className="flex items-center gap-1">
                      <span className="flex -space-x-1">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[8px]" style={{ background: "#378FE9", color: "white", zIndex: 2 }}>👍</span>
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[8px]" style={{ background: "#DF704D", color: "white", zIndex: 1 }}>❤️</span>
                      </span>
                      <span>57</span>
                    </div>
                    <span>24 comments · 6 reposts</span>
                  </div>

                  <div style={{ borderTop: "1px solid rgba(0,0,0,0.08)" }} />

                  {/* Action buttons */}
                  <div className="flex items-center justify-around py-1">
                    {["👍 Like", "💬 Comment", "🔄 Repost", "📤 Send"].map((action) => (
                      <button
                        key={action}
                        className="flex items-center gap-1.5 rounded-md px-3 py-2.5 text-xs font-semibold transition-colors hover:bg-black/[0.03]"
                        style={{ color: "rgba(0,0,0,0.55)" }}
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sign up CTA */}
        <div className="mt-10 text-center">
          <p className="text-sm" style={{ color: "#3A3541AD" }}>
            Want AI-powered content writing and strategy?{" "}
            <Link href="/signup" className="font-medium hover:underline" style={{ color: "#8C57FF" }}>
              Sign up free
            </Link>
          </p>
        </div>
      </div>

      {/* Placeholder styling for contenteditable */}
      <style jsx global>{`
        [data-placeholder]:empty::before {
          content: attr(data-placeholder);
          color: rgba(58, 53, 65, 0.35);
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
