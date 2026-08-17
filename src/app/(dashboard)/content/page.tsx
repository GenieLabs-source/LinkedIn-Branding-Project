import { FileText, Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";

export default function ContentPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Content</h1>
          <p className="text-sm text-muted-foreground">
            Manage your content calendar and post queue
          </p>
        </div>
        <ButtonLink href="/content/editor">
          <Plus className="mr-2 h-4 w-4" />
          New Post
        </ButtonLink>
      </div>
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No posts yet</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Create your first post using the AI writer or start from scratch.
        </p>
        <ButtonLink href="/content/editor" className="mt-6">
          <Plus className="mr-2 h-4 w-4" />
          Create Your First Post
        </ButtonLink>
      </div>
    </div>
  );
}
