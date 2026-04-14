import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Security · ${siteConfig.name}`,
};

export default function SecurityLegalPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-[var(--foreground)]">Security overview</h1>
      <p className="text-[var(--muted-foreground)]">
        Publish your security whitepaper, subprocessors, and contact paths here. The application
        ships with Auth.js, Prisma-backed users, S3-compatible storage abstraction, and worker
        hooks ready for SOC2-style controls.
      </p>
    </div>
  );
}
