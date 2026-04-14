import Link from "next/link";
import { Boxes, Cpu, MonitorSmartphone, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const tiles = [
  {
    title: "Premium",
    description: "Higher limits, batch runs, and advanced OCR profiles.",
    icon: Cpu,
  },
  {
    title: "Teams",
    description: "Shared libraries, approvals, and workspace analytics.",
    icon: Boxes,
  },
  {
    title: "API",
    description: "Programmatic access with signed uploads and webhooks.",
    icon: Waypoints,
  },
  {
    title: "Desktop",
    description: "Offline-first companion for air-gapped environments.",
    icon: MonitorSmartphone,
  },
] as const;

export function PremiumTeaser() {
  return (
    <section className="border-b border-[var(--border)] bg-gradient-to-br from-[var(--card)] via-[var(--background)] to-[var(--card)] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
              Platform
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Premium, Teams, API, and Desktop
            </h2>
            <p className="text-lg text-[var(--muted-foreground)]">
              Start in the browser, graduate to automation. Every tier shares the same design system
              and job model—no rewrites when you scale.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <Link href="/pricing">Compare plans</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl">
              <Link href="/business">Business overview</Link>
            </Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Card
                key={tile.title}
                className="border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]"
              >
                <CardHeader className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{tile.title}</CardTitle>
                  <CardDescription>{tile.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-[var(--muted-foreground)]">
                  Teaser only—billing and entitlements wire through Stripe metadata in later phases.
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
