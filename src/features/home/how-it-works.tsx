import { Cpu, Download, UploadCloud } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    title: "Upload securely",
    description:
      "Drag files or import from cloud drives. Everything is encrypted in transit with clear retention controls.",
    icon: UploadCloud,
  },
  {
    title: "Process in the hub",
    description:
      "Our worker tier picks up jobs, runs the right engine profile, and streams progress back to you.",
    icon: Cpu,
  },
  {
    title: "Download & share",
    description:
      "Grab signed URLs, send to teammates, or push straight into your DMS with API hooks.",
    icon: Download,
  },
] as const;

export function HowItWorks() {
  return (
    <section className="border-b border-[var(--border)] bg-[var(--card)] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
            How it works
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Upload. Fix. Convert. Done.
          </h2>
          <p className="text-lg text-[var(--muted-foreground)]">
            One consistent flow across thirty-plus tools—optimized for operators, legal teams, and
            product squads.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card
                key={step.title}
                className="border-[var(--border)] bg-[var(--background)] shadow-[var(--shadow-sm)]"
              >
                <CardContent className="space-y-4 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-[var(--foreground)]">{step.title}</h3>
                    <p className="text-sm text-[var(--muted-foreground)]">{step.description}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
