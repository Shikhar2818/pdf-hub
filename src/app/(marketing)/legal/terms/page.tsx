import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Terms · ${siteConfig.name}`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-[var(--foreground)]">Terms</h1>
      <p className="text-[var(--muted-foreground)]">
        Placeholder terms of service. Wire DPA, acceptable use, and SLA exhibits for enterprise
        customers before going live.
      </p>
    </div>
  );
}
