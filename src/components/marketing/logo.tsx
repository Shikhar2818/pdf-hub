import Link from "next/link";
import { Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-semibold", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--hub-gradient)] text-white shadow-[var(--shadow-sm)]">
        <Layers className="h-5 w-5" aria-hidden />
      </span>
      <span className="text-base tracking-tight text-[var(--foreground)]">{siteConfig.name}</span>
    </Link>
  );
}
