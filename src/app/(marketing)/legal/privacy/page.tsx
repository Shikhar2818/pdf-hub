import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy · ${siteConfig.name}`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-[var(--foreground)]">Privacy</h1>
      <p className="text-[var(--muted-foreground)]">
        Placeholder policy page. Replace with counsel-approved copy before launch. PDF Hub is
        designed for configurable retention, encryption in transit, and tenant-isolated storage.
      </p>
    </div>
  );
}
