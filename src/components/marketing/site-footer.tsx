import Link from "next/link";
import { Logo } from "@/components/marketing/logo";
import { siteConfig } from "@/config/site";
import { TOOLS } from "@/config/tools";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/business", label: "Business" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Tools",
    links: TOOLS.slice(0, 6).map((t) => ({ href: `/${t.slug}`, label: t.title })),
  },
  {
    title: "Company",
    links: [
      { href: "/business", label: "About" },
      { href: "mailto:hello@example.com", label: "Contact" },
      { href: "/features", label: "Careers" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/security", label: "Security" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/tools", label: "Tool directory" },
      { href: "/features", label: "Help center" },
      { href: "/pricing", label: "API access" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm space-y-3">
            <Logo />
            <p className="text-sm text-[var(--muted-foreground)]">{siteConfig.tagline}</p>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {columns.map((col) => (
              <div key={col.title} className="space-y-3">
                <p className="text-sm font-semibold text-[var(--foreground)]">{col.title}</p>
                <ul className="space-y-2 text-sm text-[var(--muted-foreground)]">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-[var(--foreground)]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <p className="text-[var(--muted-foreground)]/80">
            Built for teams who live in PDFs — fast, private, and obsessively polished.
          </p>
        </div>
      </div>
    </footer>
  );
}
