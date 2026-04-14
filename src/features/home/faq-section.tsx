import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { siteConfig } from "@/config/site";

const faqs = [
  {
    q: "Do I need an account?",
    a: "Yes for this SaaS MVP. Accounts are required for saved history, retention controls, quota tracking, and billing upgrades.",
  },
  {
    q: "How long are files retained?",
    a: "Temporary processing assets are retained for a limited window (default 7 days) and then soft-deleted automatically.",
  },
  {
    q: "Can I delete my files manually?",
    a: "Yes. The dashboard files page lets you remove assets immediately, and automated cleanup handles expired temp content.",
  },
  {
    q: "How do upload limits work?",
    a: "Each plan has monthly usage counters and upload-size caps. Free and premium limits are shown transparently on pricing and dashboard pages.",
  },
  {
    q: "How do you handle large files?",
    a: "Uploads are validated by plan, proxied through secure APIs, and tracked with user-owned metadata for auditing.",
  },
  {
    q: "Do you support EU data residency?",
    a: "The architecture is region-aware—pin Postgres, buckets, and workers to your preferred region when you self-host or use dedicated cloud.",
  },
  {
    q: "What about AI features?",
    a: "Summaries and translations run on isolated prompts with zero training on your files unless you opt in contractually.",
  },
] as const;

export function FaqSection() {
  return (
    <section className="bg-[var(--background)] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-[var(--primary)]">FAQ</p>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Answers for evaluators
          </h2>
          <p className="text-lg text-[var(--muted-foreground)]">
            Straightforward policies, predictable pricing, and an API-first roadmap.
          </p>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((item, idx) => (
            <AccordionItem key={item.q} value={`faq-${idx}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="flex justify-center">
          <a
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-sm)] transition-colors hover:bg-[var(--muted)]/50"
            href={siteConfig.links.support}
          >
            Contact support
          </a>
        </div>
      </div>
    </section>
  );
}
