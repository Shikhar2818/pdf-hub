import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { getRelatedTools, TOOLS_BY_SLUG, TOOL_SLUGS } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { ToolWorkspace } from "@/features/tools/components/tool-workspace";

type Props = { params: Promise<{ toolSlug: string }> };

export function generateStaticParams() {
  return TOOL_SLUGS.map((toolSlug) => ({ toolSlug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { toolSlug } = await params;
  const tool = TOOLS_BY_SLUG[toolSlug];
  if (!tool) return { title: "Tool" };
  return {
    title: `${tool.title} · ${siteConfig.name}`,
    description: tool.longDescription,
  };
}

export default async function ToolPage({ params }: Props) {
  const { toolSlug } = await params;
  const tool = TOOLS_BY_SLUG[toolSlug];
  if (!tool) notFound();

  const related = getRelatedTools(tool.slug, 4);
  const relatedSlugs =
    related.length > 0
      ? related.map((t) => t.slug)
      : Object.values(TOOLS_BY_SLUG)
          .filter((t) => t.slug !== tool.slug)
          .slice(0, 4)
          .map((t) => t.slug);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <SiteHeader />
      <div className="border-b border-[var(--border)] bg-[var(--card)]/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Button variant="ghost" size="sm" className="gap-2" asChild>
            <Link href="/tools">
              <ArrowLeft className="h-4 w-4" />
              All tools
            </Link>
          </Button>
        </div>
      </div>
      <main className="flex-1">
        <ToolWorkspace toolSlug={tool.slug} relatedSlugs={relatedSlugs} />
      </main>
      <SiteFooter />
    </div>
  );
}
