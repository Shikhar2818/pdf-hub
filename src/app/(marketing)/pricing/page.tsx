import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PLAN_LIMITS, PLAN_PRICES } from "@/config/plans";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Pricing · ${siteConfig.name}`,
  description: "Simple tiers that scale with your document volume. API and Teams add-ons coming online next.",
};

const plans = [
  {
    name: "Free",
    price: PLAN_PRICES.FREE.monthly,
    cadence: "per user / month",
    description: "For occasional processing and basic conversions.",
    features: [
      `${PLAN_LIMITS.FREE.jobsPerMonth} jobs / month`,
      `${PLAN_LIMITS.FREE.aiRunsPerMonth} AI runs / month`,
      `${PLAN_LIMITS.FREE.ocrRunsPerMonth} OCR runs / month`,
      `${Math.round(PLAN_LIMITS.FREE.maxUploadBytes / 1024 / 1024)} MB max upload`,
    ],
    cta: "Start free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Premium",
    price: PLAN_PRICES.PREMIUM.monthly,
    cadence: "per user / month",
    description: "For teams and heavy usage with premium tools and larger files.",
    features: [
      `${PLAN_LIMITS.PREMIUM.jobsPerMonth} jobs / month`,
      `${PLAN_LIMITS.PREMIUM.aiRunsPerMonth} AI runs / month`,
      `${PLAN_LIMITS.PREMIUM.ocrRunsPerMonth} OCR runs / month`,
      `${Math.round(PLAN_LIMITS.PREMIUM.maxUploadBytes / 1024 / 1024)} MB max upload`,
    ],
    cta: "Upgrade to Pro",
    href: "/dashboard/billing",
    highlighted: true,
  },
  {
    name: "Business",
    price: "Let’s talk",
    cadence: "annual agreements",
    description: "Teams needing SSO, residency, and dedicated support.",
    features: ["Everything in Pro", "SSO / SAML", "Dedicated success", "Custom SLAs"],
    cta: "Talk to sales",
    href: "/business",
    highlighted: false,
  },
] as const;

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-3xl text-center space-y-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
          Pricing
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
          Predictable plans, premium-ready structure
        </h1>
        <p className="text-lg text-[var(--muted-foreground)]">
          Billing hooks are ready: plan constants, subscription model, and checkout APIs can be switched to Stripe.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={
              plan.highlighted
                ? "border-[var(--primary)] shadow-[var(--shadow-lg)] ring-2 ring-[var(--primary)]/20"
                : "border-[var(--border)] shadow-[var(--shadow-sm)]"
            }
          >
            <CardHeader>
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="pt-4">
                <p className="text-4xl font-semibold text-[var(--foreground)]">{plan.price}</p>
                <p className="text-sm text-[var(--muted-foreground)]">{plan.cadence}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3 text-sm text-[var(--muted-foreground)]">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full rounded-xl" variant={plan.highlighted ? "default" : "outline"} asChild>
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-center text-xs text-[var(--muted-foreground)]">
        *Fair use limits apply—see business terms for throughput details.
      </p>
    </div>
  );
}
