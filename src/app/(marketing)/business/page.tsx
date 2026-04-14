import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Globe2, LifeBuoy, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Business · ${siteConfig.name}`,
  description: "Deployment options, security posture, and success programs for PDF-heavy teams.",
};

const pillars = [
  {
    title: "Deployment flexibility",
    body: "Multi-tenant SaaS today, dedicated VPC tomorrow. Workers scale independently from the web tier.",
    icon: Globe2,
  },
  {
    title: "Enterprise controls",
    body: "SSO, SCIM hooks, audit exports, and data residency switches align with procurement checklists.",
    icon: Shield,
  },
  {
    title: "Human support",
    body: "Solutions engineers for onboarding, runbooks for incident response, and shared Slack for critical customers.",
    icon: LifeBuoy,
  },
] as const;

export default function BusinessPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <header className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
            Business
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
            PDF operations at enterprise depth
          </h1>
          <p className="text-lg text-[var(--muted-foreground)]">
            PDF Hub mirrors how serious teams ship documents: opinionated UX, boringly reliable
            infrastructure, and APIs that stay stable across releases.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <Link href="mailto:sales@example.com">Book a walkthrough</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl">
              <Link href="/pricing">Review pricing</Link>
            </Button>
          </div>
        </div>
        <Card className="border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-md)]">
          <CardHeader>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
              <Building2 className="h-6 w-6" />
            </div>
            <CardTitle>Implementation snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
            <p>• Postgres + Prisma for durable metadata</p>
            <p>• S3-compatible object storage for payloads</p>
            <p>• Worker tier ready for BullMQ / SQS adapters</p>
            <p>• Auth.js today, SAML bridge on the roadmap</p>
          </CardContent>
        </Card>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <Card key={p.title} className="border-[var(--border)] shadow-[var(--shadow-sm)]">
              <CardHeader className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--muted)]/60 text-[var(--primary)]">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">{p.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-[var(--muted-foreground)]">{p.body}</CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
