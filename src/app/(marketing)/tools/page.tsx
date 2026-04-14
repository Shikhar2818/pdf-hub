import type { Metadata } from "next";
import Link from "next/link";
import { TOOL_CATEGORIES, TOOLS } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: `Tools · ${siteConfig.name}`,
  description: "Browse every PDF Hub tool by category—merge, split, convert, secure, and more.",
};

export default function ToolsDirectoryPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <header className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
          Directory
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)]">
          Tools built for operators
        </h1>
        <p className="text-lg text-[var(--muted-foreground)]">
          Each route ships with the same upload shell, progress tracking, and premium-aware
          settings panel—swap in your engines without redesigning UX.
        </p>
      </header>

      <div className="space-y-14">
        {TOOL_CATEGORIES.map((cat) => {
          const tools = TOOLS.filter((t) => t.category === cat.id);
          return (
            <section key={cat.id} className="space-y-5">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--foreground)]">{cat.label}</h2>
                <p className="text-sm text-[var(--muted-foreground)]">{cat.description}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.slug}
                      href={`/${tool.slug}`}
                      className={cn(
                        "flex gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-sm)] transition-all duration-200",
                        "hover:-translate-y-0.5 hover:border-[var(--primary)]/35 hover:shadow-[var(--shadow-md)]",
                      )}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--foreground)]">{tool.title}</p>
                        <p className="text-sm text-[var(--muted-foreground)]">{tool.description}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
