import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireDashboardUser } from "@/lib/auth/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PLAN_PRICES } from "@/config/plans";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Billing · ${siteConfig.name}`,
};

export default async function BillingPage() {
  const user = await requireDashboardUser("/dashboard/billing");
  const subscription = await prisma.subscription.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Billing</h1>
        <p className="text-[var(--muted-foreground)]">
          Subscription records and billing endpoints are wired for Stripe-ready rollout.
        </p>
      </div>
      <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
        <CardHeader>
          <CardTitle>Current plan</CardTitle>
          <CardDescription>
            Free: {PLAN_PRICES.FREE.monthly} · Premium: {PLAN_PRICES.PREMIUM.monthly}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-[var(--muted-foreground)]">
            Subscription status: {subscription?.status ?? "No active subscription"}.
          </p>
          <div className="flex flex-wrap gap-3">
          <Button asChild className="rounded-xl">
            <Link href="/pricing">Compare plans</Link>
          </Button>
          <Button variant="outline" className="rounded-xl" asChild>
            <Link href="/business">Invoice billing</Link>
          </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
