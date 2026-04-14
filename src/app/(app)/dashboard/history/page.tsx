import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { requireDashboardUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: `History · ${siteConfig.name}`,
};

export default async function HistoryPage() {
  const user = await requireDashboardUser("/dashboard/history");
  const runs = await prisma.toolRun.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">History</h1>
        <p className="text-[var(--muted-foreground)]">
          Your tool runs are saved by account so you can come back later.
        </p>
      </div>
      <Card className="border-[var(--border)] bg-[var(--card)]/60">
        <CardHeader>
          <CardTitle>Recent runs</CardTitle>
          <CardDescription>Status, timestamps, and tool metadata.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
          {runs.length === 0 ? (
            <p>No runs yet. Start with any tool and your processing history appears here.</p>
          ) : (
            runs.map((run) => (
              <div key={run.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3">
                <div>
                  <p className="font-medium text-[var(--foreground)]">{run.toolSlug}</p>
                  <p className="text-xs">{run.createdAt.toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{run.status}</Badge>
                  <span className="text-xs">
                    {run.durationMs ? `${Math.round(run.durationMs / 1000)}s` : "—"}
                  </span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
