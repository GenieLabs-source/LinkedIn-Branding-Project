import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Image, LayoutGrid, Smile, Presentation } from "lucide-react";

const tools = [
  {
    title: "LinkedIn Banner",
    description: "Generate a professional banner for your LinkedIn profile",
    href: "/create/banner",
    icon: Presentation,
  },
  {
    title: "Post Image",
    description: "Create eye-catching images for your LinkedIn posts",
    href: "/create/image",
    icon: Image,
  },
  {
    title: "Carousel",
    description: "Build multi-slide carousels as PDF documents",
    href: "/create/carousel",
    icon: LayoutGrid,
  },
];

export default function CreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create</h1>
        <p className="text-sm text-muted-foreground">
          Generate visual content for your LinkedIn presence
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link key={tool.href} href={tool.href}>
            <Card className="h-full transition-colors hover:border-primary/50 hover:bg-accent/50">
              <CardHeader>
                <tool.icon className="mb-2 h-8 w-8 text-primary" />
                <CardTitle className="text-lg">{tool.title}</CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
