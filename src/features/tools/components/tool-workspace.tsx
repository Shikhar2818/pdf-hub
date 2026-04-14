"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import * as React from "react";
import { CloudImportButtons } from "@/components/upload/cloud-import-buttons";
import { PdfUploadZone } from "@/components/upload/pdf-upload-zone";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ToolFormState } from "@/config/tool-processing";
import { getToolUploadMode } from "@/config/tool-processing";
import { TOOLS_BY_SLUG } from "@/config/tools";
import { ToolExtraFields } from "@/features/tools/components/tool-extra-fields";
import { cn } from "@/lib/utils";

type Phase = "idle" | "processing" | "done" | "error";

type JobStatusPayload = {
  status: string;
  progress?: number;
  error?: string | null;
  download_token?: string | null;
  download_filename?: string | null;
};

const demoFaqs = [
  {
    q: "Is my file stored on your servers?",
    a: "Files land in isolated temp workspaces on the processing service, then auto-expire. Downloads use short-lived tokens proxied through this app—no public object URLs.",
  },
  {
    q: "Do you support batch processing?",
    a: "Merge and image-to-PDF accept multiple files. Other tools default to single-document flows with validation on the API.",
  },
  {
    q: "What if the worker is offline?",
    a: "You will see a clear error. Start the FastAPI worker locally or in Docker and set PDF_WORKER_URL / PDF_WORKER_SECRET in .env.",
  },
];

export function ToolWorkspace({
  toolSlug,
  relatedSlugs,
}: {
  toolSlug: string;
  relatedSlugs: string[];
}) {
  const tool = TOOLS_BY_SLUG[toolSlug];
  const related = relatedSlugs
    .map((s) => TOOLS_BY_SLUG[s])
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const uploadMode = getToolUploadMode(toolSlug);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [progress, setProgress] = React.useState(0);
  const [files, setFiles] = React.useState<File[]>([]);
  const [jobId, setJobId] = React.useState<string | null>(null);
  const [downloadHref, setDownloadHref] = React.useState<string | null>(null);
  const [resultName, setResultName] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<ToolFormState>({
    splitEveryPage: true,
    rotateAngle: 90,
    watermarkText: "DRAFT",
    dpi: 150,
    ocrLanguage: "eng",
    targetLang: "es",
    redactPage: 1,
  });

  const pollRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  if (!tool) return null;

  const reset = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
    setPhase("idle");
    setProgress(0);
    setFiles([]);
    setJobId(null);
    setDownloadHref(null);
    setResultName(null);
    setError(null);
  };

  const onFilesSelected = (list: FileList | null) => {
    if (!list?.length) return;
    setFiles(Array.from(list));
    setError(null);
    setPhase("idle");
    setDownloadHref(null);
    setJobId(null);
    setResultName(null);
  };

  const startJob = async () => {
    setError(null);
    if (files.length < uploadMode.minFiles) {
      setError(`Select at least ${uploadMode.minFiles} file(s).`);
      return;
    }
    setPhase("processing");
    setProgress(5);
    try {
      const body = new FormData();
      body.set("tool_slug", toolSlug);
      body.set("form", JSON.stringify(form));
      for (const f of files) {
        body.append("files", f, f.name);
      }
      const res = await fetch("/api/pdf/jobs", { method: "POST", body });
      const data = (await res.json()) as { job_id?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not start job");
      }
      if (!data.job_id) throw new Error("Missing job id");
      setJobId(data.job_id);
      setProgress(15);

      pollRef.current = setInterval(async () => {
        try {
          const st = await fetch(`/api/pdf/jobs/${data.job_id}`, { cache: "no-store" });
          const json = (await st.json()) as JobStatusPayload;
          if (!st.ok) throw new Error("Status request failed");
          const p = typeof json.progress === "number" ? json.progress : 0;
          setProgress(Math.max(15, Math.min(95, p || 30)));
          if (json.status === "failed") {
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = null;
            setPhase("error");
            setError(json.error || "Processing failed");
          }
          if (json.status === "completed" && json.download_token) {
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = null;
            setProgress(100);
            setPhase("done");
            setResultName(json.download_filename || "download");
            setDownloadHref(
              `/api/pdf/jobs/${data.job_id}/download?token=${encodeURIComponent(json.download_token)}`,
            );
          }
        } catch (e) {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          setPhase("error");
          setError(e instanceof Error ? e.message : "Polling failed");
        }
      }, 700);
    } catch (e) {
      setPhase("error");
      setError(e instanceof Error ? e.message : "Unexpected error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{tool.categoryLabel}</Badge>
          {tool.premium ? <Badge variant="premium">Pro</Badge> : null}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
          {tool.title}
        </h1>
        <p className="max-w-3xl text-lg text-[var(--muted-foreground)]">{tool.longDescription}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden border-[var(--border)] shadow-[var(--shadow-md)]">
          <CardHeader className="space-y-1 border-b border-[var(--border)] bg-[var(--muted)]/30 pb-4">
            <CardTitle className="text-base">Upload</CardTitle>
            <CardDescription>
              {uploadMode.multiple
                ? "Select multiple files when required (e.g. merge, images to PDF)."
                : "Select a PDF to process (200 MB max)."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {error && phase === "error" ? (
              <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Something went wrong</p>
                  <p className="text-red-800/90 dark:text-red-100/80">{error}</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={reset}>
                    Try again
                  </Button>
                </div>
              </div>
            ) : null}

            <PdfUploadZone
              accept={uploadMode.accept}
              multiple={uploadMode.multiple}
              isBusy={phase === "processing"}
              disabled={phase === "done"}
              onFilesSelected={onFilesSelected}
            />

            {files.length > 0 ? (
              <ul className="text-sm text-[var(--muted-foreground)]">
                {files.map((f) => (
                  <li key={f.name + f.size}>
                    <span className="font-medium text-[var(--foreground)]">{f.name}</span> —{" "}
                    {(f.size / 1024 / 1024).toFixed(2)} MB
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={startJob}
                disabled={
                  phase === "processing" ||
                  phase === "done" ||
                  files.length < uploadMode.minFiles
                }
              >
                {phase === "processing" ? "Processing…" : "Run tool"}
              </Button>
              <Button type="button" variant="outline" onClick={reset} disabled={phase === "processing"}>
                Reset
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                Cloud sources
              </p>
              <CloudImportButtons disabled={phase === "processing"} />
            </div>

            {phase === "processing" ? (
              <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--muted)]/20 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Processing</span>
                  <span className="tabular-nums text-[var(--muted-foreground)]">{progress}%</span>
                </div>
                <Progress value={progress} />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Job {jobId ? <code className="rounded bg-[var(--muted)] px-1">{jobId}</code> : "…"} on
                  the worker service.
                </p>
              </div>
            ) : null}

            {phase === "done" && downloadHref ? (
              <div className="flex flex-col gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                  <div>
                    <p className="font-medium text-[var(--foreground)]">Ready to download</p>
                    <p className="text-sm text-[var(--muted-foreground)]">
                      {resultName ?? "output"} — tokenized link expires with the job workspace.
                    </p>
                  </div>
                </div>
                <Button className="shrink-0" asChild>
                  <a href={downloadHref} download={resultName ?? true}>
                    Download
                  </a>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
            <CardHeader>
              <CardTitle className="text-base">Tool settings</CardTitle>
              <CardDescription>Validated server-side by the worker</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="options">
                <TabsList className="w-full">
                  <TabsTrigger className="flex-1" value="options">
                    Options
                  </TabsTrigger>
                  <TabsTrigger className="flex-1" value="notes">
                    Notes
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="options" className="space-y-4 pt-4">
                  <ToolExtraFields toolSlug={toolSlug} value={form} onChange={setForm} />
                  {!["remove-pages", "extract-pages", "organize-pdf", "split-pdf", "rotate-pdf", "add-watermark", "protect-pdf", "unlock-pdf", "pdf-to-jpg", "ocr-pdf", "crop-pdf", "redact-pdf", "translate-pdf"].includes(toolSlug) ? (
                    <p className="text-sm text-[var(--muted-foreground)]">
                      This tool uses defaults. Extend `ToolExtraFields` when you need more controls.
                    </p>
                  ) : null}
                </TabsContent>
                <TabsContent value="notes" className="space-y-3 pt-4 text-sm text-[var(--muted-foreground)]">
                  <p>
                    AI tools use <code className="rounded bg-[var(--muted)] px-1">GEMINI_API_KEY</code>{" "}
                    (or OpenAI-compatible fallback) on the worker. OCR prefers{" "}
                    <code className="rounded bg-[var(--muted)] px-1">ocrmypdf</code> + Tesseract.
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {tool.premium ? (
            <Card className="border-amber-200/80 bg-gradient-to-br from-amber-50 to-white shadow-[var(--shadow-sm)] dark:border-amber-500/30 dark:from-amber-500/10 dark:to-[var(--card)]">
              <CardHeader className="space-y-2">
                <div className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
                  <Sparkles className="h-4 w-4" />
                  <CardTitle className="text-base">Unlock Pro automation</CardTitle>
                </div>
                <CardDescription className="text-amber-900/80 dark:text-amber-100/80">
                  Batch APIs, team retention rules, and priority workers ship with Pro and Business
                  plans.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/pricing">View plans</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/business">Talk to sales</Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Related tools</h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Stay in flow with adjacent steps your team runs daily.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((r) => {
            const Icon = r.icon;
            return (
              <Link
                key={r.slug}
                href={`/${r.slug}`}
                className={cn(
                  "group flex gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-sm)] transition-all duration-200",
                  "hover:-translate-y-0.5 hover:border-[var(--primary)]/35 hover:shadow-[var(--shadow-md)]",
                )}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] transition-colors group-hover:bg-[var(--primary)]/15">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--foreground)]">{r.title}</p>
                  <p className="line-clamp-2 text-sm text-[var(--muted-foreground)]">
                    {r.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {demoFaqs.map((item, idx) => (
            <AccordionItem key={item.q} value={`item-${idx}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
