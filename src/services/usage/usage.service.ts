import { PLAN_LIMITS } from "@/config/plans";
import { resolvePlanTier } from "@/lib/entitlements";
import { prisma } from "@/lib/prisma";

type UsageKind = "job" | "ai" | "ocr";

function monthKey(date = new Date()) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function getOrCreateUsageWindow(userId: string, at = new Date()) {
  const key = monthKey(at);
  return prisma.usageWindow.upsert({
    where: { userId_windowMonth: { userId, windowMonth: key } },
    update: {},
    create: { userId, windowMonth: key },
  });
}

export async function checkUsageAllowance(params: {
  userId: string;
  role?: string | null;
  planTier?: string | null;
  toolSlug: string;
}) {
  const tier = resolvePlanTier(params);
  const limits = PLAN_LIMITS[tier];
  const window = await getOrCreateUsageWindow(params.userId);
  const aiTool = params.toolSlug === "ai-summarizer" || params.toolSlug === "translate-pdf";
  const ocrTool = params.toolSlug === "ocr-pdf";

  if (window.jobsCount >= limits.jobsPerMonth) {
    return { allowed: false, reason: "Monthly job quota reached." };
  }
  if (aiTool && window.aiCount >= limits.aiRunsPerMonth) {
    return { allowed: false, reason: "Monthly AI quota reached." };
  }
  if (ocrTool && window.ocrCount >= limits.ocrRunsPerMonth) {
    return { allowed: false, reason: "Monthly OCR quota reached." };
  }
  return { allowed: true, reason: null as string | null };
}

export async function recordUsage(params: {
  userId: string;
  toolSlug: string;
  kind: UsageKind;
  bytes?: number;
  wasLimited?: boolean;
}) {
  const key = monthKey();
  await prisma.usageWindow.upsert({
    where: { userId_windowMonth: { userId: params.userId, windowMonth: key } },
    update: {
      jobsCount: { increment: params.kind === "job" ? 1 : 0 },
      aiCount: { increment: params.kind === "ai" ? 1 : 0 },
      ocrCount: { increment: params.kind === "ocr" ? 1 : 0 },
      bytesUsed: { increment: BigInt(params.bytes ?? 0) },
    },
    create: {
      userId: params.userId,
      windowMonth: key,
      jobsCount: params.kind === "job" ? 1 : 0,
      aiCount: params.kind === "ai" ? 1 : 0,
      ocrCount: params.kind === "ocr" ? 1 : 0,
      bytesUsed: BigInt(params.bytes ?? 0),
    },
  });
  await prisma.usageEvent.create({
    data: {
      userId: params.userId,
      toolSlug: params.toolSlug,
      metric: params.kind,
      units: 1,
      bytes: BigInt(params.bytes ?? 0),
      wasLimited: params.wasLimited ?? false,
    },
  });
}
