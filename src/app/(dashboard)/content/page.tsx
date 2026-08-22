import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Plus,
  Image,
  Layers,
  Video,
  FileEdit,
  Star,
} from "lucide-react";
import type { PostFormat, PostStatus } from "@/types";
import Link from "next/link";

const STATUS_COLORS: Record<PostStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  review: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  approved: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  scheduled: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  posted: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

const FORMAT_ICONS: Record<PostFormat, React.ElementType> = {
  text: FileEdit,
  image: Image,
  carousel: Layers,
  reel: Video,
  article: FileText,
  poll: FileText,
};

function truncate(str: string, len: number): string {
  if (str.length <= len) return str;
  return str.slice(0, len).trimEnd() + "...";
}

export default async function ContentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: posts } = await supabase
    .from("posts")
    .select("id, title, content, content_plain, pillar, post_type, format, score, status, scheduled_for, posted_at, created_at, hook")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const hasPosts = posts && posts.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Content</h1>
          <p className="text-sm text-muted-foreground">
            {hasPosts
              ? `${posts.length} post${posts.length !== 1 ? "s" : ""} — manage your content queue`
              : "Create and manage your LinkedIn content"}
          </p>
        </div>
        <ButtonLink href="/content/editor">
          <Plus className="mr-2 h-4 w-4" />
          New Post
        </ButtonLink>
      </div>

      {!hasPosts ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">No posts yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Create your first post using the AI writer or generate posts from your content calendar.
          </p>
          <ButtonLink href="/content/editor" className="mt-6">
            <Plus className="mr-2 h-4 w-4" />
            Create Your First Post
          </ButtonLink>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const FormatIcon =
              FORMAT_ICONS[(post.format as PostFormat) || "text"] || FileEdit;
            const status = (post.status as PostStatus) || "draft";
            const preview =
              post.hook ||
              post.title ||
              truncate(post.content_plain || post.content || "", 120);
            const date = post.posted_at || post.scheduled_for || post.created_at;

            return (
              <Link key={post.id} href={`/content/editor?id=${post.id}`}>
                <Card className="transition-colors hover:bg-muted/50 cursor-pointer">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <FormatIcon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm font-medium leading-snug line-clamp-2">
                          {preview}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="secondary"
                            className={`text-xs ${STATUS_COLORS[status]}`}
                          >
                            {status}
                          </Badge>
                          {post.pillar && (
                            <Badge variant="outline" className="text-xs">
                              {post.pillar}
                            </Badge>
                          )}
                          {post.format && post.format !== "text" && (
                            <Badge variant="outline" className="text-xs">
                              {post.format}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {new Date(date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                      {post.score != null && (
                        <div className="flex shrink-0 items-center gap-1 text-sm">
                          <Star className="h-3.5 w-3.5 text-yellow-500" />
                          <span className="font-medium">
                            {Math.round(post.score as number)}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
