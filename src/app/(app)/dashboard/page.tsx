import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireDashboardUser } from "@/lib/auth/guards";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PLAN_LIMITS } from "@/config/plans";
import { TOOLS } from "@/config/tools";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Dashboard · ${siteConfig.name}`,
};

export default async function DashboardPage() {
  const user = await requireDashboardUser("/dashboard");
  const [dbUser, latestJobs, latestFiles, usageWindow] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: { planTier: true, favoriteToolSlugs: true },
    }),
    prisma.processingJob.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, toolSlug: true, status: true, createdAt: true },
    }),
    prisma.fileAsset.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, filename: true, byteSize: true, createdAt: true },
    }),
    prisma.usageWindow.findFirst({
      where: { userId: user.id },
      orderBy: { windowMonth: "desc" },
      select: { jobsCount: true, aiCount: true, ocrCount: true, bytesUsed: true },
    }),
  ]);
  const tier = dbUser?.planTier ?? "FREE";
  const limits = PLAN_LIMITS[tier];
  const picks = (dbUser?.favoriteToolSlugs?.length ? dbUser.favoriteToolSlugs : TOOLS.slice(0, 3).map((x) => x.slug))
    .map((slug) => TOOLS.find((tool) => tool.slug === slug))
    .filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--muted-foreground)]">Overview</p>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Welcome back{user?.name ? `, ${user.name}` : ""}
        </h1>
        <p className="text-[var(--muted-foreground)]">
          Track your monthly limits, recent output files, and upgrade options from one place.
        </p>
      </div>
      {tier === "FREE" ? (
        <Card className="border-amber-200 bg-amber-50/70 dark:border-amber-900/40 dark:bg-amber-900/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Upgrade for faster throughput</CardTitle>
            <CardDescription>
              Premium unlocks larger uploads, expanded monthly limits, and higher AI/OCR allowances.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link href="/pricing">See premium plans</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            label: "Monthly jobs",
            value: `${usageWindow?.jobsCount ?? 0}/${limits.jobsPerMonth}`,
            hint: "Current month usage",
          },
          {
            label: "Storage tracked",
            value: `${((Number(usageWindow?.bytesUsed ?? 0) || 0) / 1024 / 1024).toFixed(1)} MB`,
            hint: "From usage events",
          },
          { label: "Plan", value: tier, hint: "Controls feature access and upload limits" },
        ].map((stat) => (
          <Card key={stat.label} className="border-[var(--border)] shadow-[var(--shadow-sm)]">
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle className="text-3xl">{stat.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--muted-foreground)]">{stat.hint}</CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Jump back in</CardTitle>
            <CardDescription>Your favorites and recently used tools.</CardDescription>
          </div>
          <Button variant="outline" className="rounded-xl" asChild>
            <Link href="/tools">View all tools</Link>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {picks.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--primary)]/40"
            >
              <span>{tool.title}</span>
              {tool.premium ? <Badge variant="premium">Pro</Badge> : null}
            </Link>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
          <CardHeader>
            <CardTitle>Recent jobs</CardTitle>
            <CardDescription>Latest processing attempts and current status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {latestJobs.length === 0 ? (
              <p className="text-[var(--muted-foreground)]">No jobs yet. Run your first tool to populate history.</p>
            ) : (
              latestJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
                  <div>
                    <p className="font-medium">{job.toolSlug}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{job.createdAt.toLocaleString()}</p>
                  </div>
                  <Badge variant="secondary">{job.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
          <CardHeader>
            <CardTitle>Recent files</CardTitle>
            <CardDescription>Uploaded and generated artifacts tied to your account.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {latestFiles.length === 0 ? (
              <p className="text-[var(--muted-foreground)]">No files tracked yet.</p>
            ) : (
              latestFiles.map((file) => (
                <div key={file.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
                  <div>
                    <p className="font-medium">{file.filename}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{(file.byteSize / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">{file.createdAt.toLocaleDateString()}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
