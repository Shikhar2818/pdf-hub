import { BadgeCheck, Lock, Server } from "lucide-react";

const items = [
  {
    title: "Encryption everywhere",
    body: "TLS 1.2+ for transit, SSE for object storage, and optional customer-managed keys for regulated teams.",
    icon: Lock,
  },
  {
    title: "Isolation by design",
    body: "Jobs are sandboxed per account. Temp paths and file metadata are owned per user and never shared cross-account.",
    icon: Server,
  },
  {
    title: "Transparent limitations",
    body: "Free tiers have explicit AI/OCR and upload limits. Premium adds higher quotas; future enterprise controls include SSO and policy packs.",
    icon: BadgeCheck,
  },
] as const;

export function SecuritySection() {
  return (
    <section className="border-b border-[var(--border)] bg-[var(--background)] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
              Security & privacy
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              Trust built for regulated work
            </h2>
            <p className="text-lg text-[var(--muted-foreground)]">
              PDF Hub is architected like infrastructure software: explicit boundaries, measurable
              controls, and upgrade paths for enterprise requirements.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)]"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--muted)]/60 text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-[var(--foreground)]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
