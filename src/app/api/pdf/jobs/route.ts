import { NextResponse } from "next/server";
import { buildToolOptions, getToolUploadMode, type ToolFormState } from "@/config/tool-processing";
import { TOOLS_BY_SLUG } from "@/config/tools";
import { maxUploadBytes, resolvePlanTier } from "@/lib/entitlements";
import { requireUser } from "@/lib/auth/guards";
import { workerCreateJob } from "@/lib/pdf-worker/client";
import { prisma } from "@/lib/prisma";
import { createInputFileAsset } from "@/services/file-assets";
import { checkUsageAllowance, recordUsage } from "@/services/usage/usage.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Hook: integrate Redis / Upstash rate limiting per IP here. */
function rateLimitHook(ip: string | null): boolean {
  void ip;
  return true;
}

export async function POST(request: Request) {
  let sessionUser;
  try {
    sessionUser = await requireUser();
  } catch {
    return NextResponse.json({ error: "You must be logged in to run tools." }, { status: 401 });
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, role: true, planTier: true },
  });
  if (!dbUser) {
    return NextResponse.json({ error: "User not found" }, { status: 401 });
  }

  if (!rateLimitHook(request.headers.get("x-forwarded-for"))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart body" }, { status: 400 });
  }

  const toolSlug = String(form.get("tool_slug") || "").trim();
  if (!toolSlug) {
    return NextResponse.json({ error: "tool_slug is required" }, { status: 400 });
  }
  const tool = TOOLS_BY_SLUG[toolSlug];
  if (!tool) {
    return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
  }

  const mode = getToolUploadMode(toolSlug);
  const files = form.getAll("files").filter((x): x is File => x instanceof File);
  const planTier = resolvePlanTier(dbUser);
  const maxBytes = maxUploadBytes(dbUser);

  if (files.length < mode.minFiles || files.length > mode.maxFiles) {
    return NextResponse.json(
      { error: `This tool needs between ${mode.minFiles} and ${mode.maxFiles} file(s)` },
      { status: 400 },
    );
  }

  for (const f of files) {
    if (f.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds ${(maxBytes / 1024 / 1024).toFixed(0)} MB limit for your plan` },
        { status: 400 },
      );
    }
  }

  const allowance = await checkUsageAllowance({
    userId: dbUser.id,
    role: dbUser.role,
    planTier: dbUser.planTier,
    toolSlug,
  });
  if (!allowance.allowed) {
    return NextResponse.json(
      {
        error: allowance.reason,
        upgrade_url: "/pricing",
      },
      { status: 403 },
    );
  }

  let options: Record<string, unknown> = {};
  const optionsRaw = form.get("options");
  if (typeof optionsRaw === "string" && optionsRaw.trim()) {
    try {
      const parsed = JSON.parse(optionsRaw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        options = { ...(parsed as Record<string, unknown>) };
      }
    } catch {
      return NextResponse.json({ error: "Invalid options JSON" }, { status: 400 });
    }
  }

  const formState = form.get("form");
  if (typeof formState === "string" && formState.trim()) {
    try {
      const parsed = JSON.parse(formState) as ToolFormState;
      options = { ...options, ...buildToolOptions(toolSlug, parsed) };
    } catch {
      return NextResponse.json({ error: "Invalid form JSON" }, { status: 400 });
    }
  } else {
    options = { ...options, ...buildToolOptions(toolSlug, {}) };
  }

  try {
    const { job_id } = await workerCreateJob(toolSlug, files, options);
    const premiumHint = tool.premium && planTier === "FREE";

    await prisma.processingJob.create({
      data: {
        id: job_id,
        userId: dbUser.id,
        toolSlug,
        status: "PENDING",
        metadata: {
          source: "web",
          planTier,
          premiumHint,
          optionKeys: Object.keys(options),
        },
      },
    });
    await prisma.toolRun.create({
      data: {
        userId: dbUser.id,
        jobId: job_id,
        toolSlug,
        status: "PENDING",
        inputFileCount: files.length,
        startedAt: new Date(),
      },
    });
    for (const file of files) {
      await createInputFileAsset({
        userId: dbUser.id,
        jobId: job_id,
        toolSlug,
        file,
      });
    }

    const isAi = toolSlug === "ai-summarizer" || toolSlug === "translate-pdf";
    const isOcr = toolSlug === "ocr-pdf";
    await recordUsage({
      userId: dbUser.id,
      toolSlug,
      kind: "job",
      bytes: files.reduce((sum, file) => sum + file.size, 0),
      wasLimited: premiumHint,
    });
    if (isAi) {
      await recordUsage({ userId: dbUser.id, toolSlug, kind: "ai", wasLimited: premiumHint });
    }
    if (isOcr) {
      await recordUsage({ userId: dbUser.id, toolSlug, kind: "ocr", wasLimited: premiumHint });
    }
    return NextResponse.json({
      job_id,
      plan_tier: planTier,
      upgrade_message: premiumHint
        ? "This premium tool is running in free-mode limits. Upgrade for higher allowances."
        : undefined,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Worker unavailable";
    const status = message.includes("not configured") ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
