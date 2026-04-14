"use client";

import Link from "next/link";
import { ArrowRight, FileText, ShieldCheck, Sparkles } from "lucide-react";
import * as React from "react";
import { CloudImportButtons } from "@/components/upload/cloud-import-buttons";
import { PdfUploadZone } from "@/components/upload/pdf-upload-zone";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/config/site";

export function HeroSection() {
  const [picked, setPicked] = React.useState<string | null>(null);

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-b from-[var(--card)] via-[var(--background)] to-[var(--background)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--primary)_18%,transparent),transparent_45%),radial-gradient(circle_at_80%_0%,color-mix(in_srgb,#6366f1_14%,transparent),transparent_40%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs font-medium text-[var(--muted-foreground)] shadow-[var(--shadow-sm)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
            Fast PDF tools for real work
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
              {siteConfig.tagline}
            </h1>
            <p className="max-w-xl text-lg text-[var(--muted-foreground)]">
              Upload. Fix. Convert. Done. PDF Hub keeps every tool consistent, fast, and ready for
              teams that ship documents daily.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              size="lg"
              className="h-12 rounded-xl px-6 text-base shadow-[var(--shadow-md)]"
              onClick={() => document.getElementById("hero-pdf-upload")?.click()}
            >
              Select PDF file
            </Button>
            <Button size="lg" variant="outline" className="h-12 rounded-xl px-6 text-base" asChild>
              <Link href="/tools" className="gap-2">
                Explore tools
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--muted-foreground)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              TLS in transit · configurable retention
            </div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--primary)]" />
              Built for volume workflows
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <PdfUploadZone
            inputId="hero-pdf-upload"
            className="min-h-[260px] border-[var(--border)] shadow-[var(--shadow-md)]"
            hint="We never train models on your documents without explicit consent."
            onFilesSelected={(files) => {
              const f = files?.item(0);
              setPicked(f ? f.name : null);
            }}
          />
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
              Import from cloud
            </p>
            <CloudImportButtons />
          </div>
          {picked ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              Selected <span className="font-medium text-[var(--foreground)]">{picked}</span> —
              continue in any tool route to run the pipeline.
            </p>
          ) : null}

          <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                <FileText className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--foreground)]">Live preview card</p>
                <p className="text-sm text-[var(--muted-foreground)]">
                  Thumbnails, page counts, and warnings surface here once processing is wired to
                  storage.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
