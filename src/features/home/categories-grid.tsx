import Link from "next/link";
import { TOOL_CATEGORIES, TOOLS } from "@/config/tools";
import { cn } from "@/lib/utils";

export function CategoriesGrid() {
  return (
    <section className="border-b border-[var(--border)] bg-[var(--background)] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">
            Tool library
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Every PDF workflow, organized
          </h2>
          <p className="text-lg text-[var(--muted-foreground)]">
            Pick a category to browse—each card routes to a production-ready tool shell with shared
            upload, progress, and results patterns.
          </p>
        </div>

        <div className="space-y-12">
          {TOOL_CATEGORIES.map((cat) => {
            const tools = TOOLS.filter((t) => t.category === cat.id);
            return (
              <div key={cat.id} className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-[var(--foreground)]">{cat.label}</h3>
                    <p className="text-sm text-[var(--muted-foreground)]">{cat.description}</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={tool.slug}
                        href={`/${tool.slug}`}
                        className={cn(
                          "group relative flex gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-sm)] transition-all duration-200",
                          "hover:-translate-y-0.5 hover:border-[var(--primary)]/35 hover:shadow-[var(--shadow-md)]",
                        )}
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] transition-colors group-hover:bg-[var(--primary)]/15">
                          <Icon className="h-6 w-6" aria-hidden />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-[var(--foreground)]">{tool.title}</p>
                            {tool.premium ? (
                              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                                Pro
                              </span>
                            ) : null}
                          </div>
                          <p className="text-sm text-[var(--muted-foreground)]">{tool.description}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
