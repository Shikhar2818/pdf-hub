import type { Metadata } from "next";
import Link from "next/link";
import { Gauge, LayoutTemplate, PlugZap, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Features · ${siteConfig.name}`,
  description: "Shared layouts, observant UX, and API hooks that keep PDF Hub consistent end to end.",
};

const highlights = [
  {
    title: "Unified tool shell",
    body: "Every route reuses the same upload, settings, progress, and download anatomy—users learn once.",
    icon: LayoutTemplate,
  },
  {
    title: "Performance aware",
    body: "Optimistic UI states, streaming progress, and worker fan-out keep large jobs feeling responsive.",
    icon: Gauge,
  },
  {
    title: "Automation ready",
    body: "REST shape under /api/v1/* mirrors dashboard actions so you can script without headless browsers.",
    icon: PlugZap,
  },
  {
    title: "Workflow friendly",
    body: "History, files, and billing routes give operators a home base beyond one-off conversions.",
    icon: Workflow,
  },
] as const;

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <header className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
          Features
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
          Product depth you can feel in the first session
        </h1>
        <p className="text-lg text-[var(--muted-foreground)]">
          We sweat the boring parts—spacing, hierarchy, loading states—so your PDF stack feels as
          considered as the rest of your SaaS portfolio.
        </p>
        <Button asChild className="rounded-xl">
          <Link href="/tools">Open the tool library</Link>
        </Button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {highlights.map((h) => {
          const Icon = h.icon;
          return (
            <Card key={h.title} className="border-[var(--border)] shadow-[var(--shadow-sm)]">
              <CardHeader className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-xl">{h.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-[var(--muted-foreground)]">{h.body}</CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
