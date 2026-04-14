export type PlanTier = "FREE" | "PREMIUM";

export type PlanLimits = {
  jobsPerMonth: number;
  aiRunsPerMonth: number;
  ocrRunsPerMonth: number;
  maxUploadBytes: number;
  allowPremiumTools: boolean;
};

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  FREE: {
    jobsPerMonth: envInt("PLAN_FREE_JOBS_PER_MONTH", 60),
    aiRunsPerMonth: envInt("PLAN_FREE_AI_RUNS_PER_MONTH", 10),
    ocrRunsPerMonth: envInt("PLAN_FREE_OCR_RUNS_PER_MONTH", 10),
    maxUploadBytes: envInt("PLAN_FREE_MAX_UPLOAD_BYTES", 25 * 1024 * 1024),
    allowPremiumTools: false,
  },
  PREMIUM: {
    jobsPerMonth: envInt("PLAN_PREMIUM_JOBS_PER_MONTH", 3000),
    aiRunsPerMonth: envInt("PLAN_PREMIUM_AI_RUNS_PER_MONTH", 1000),
    ocrRunsPerMonth: envInt("PLAN_PREMIUM_OCR_RUNS_PER_MONTH", 1000),
    maxUploadBytes: envInt("PLAN_PREMIUM_MAX_UPLOAD_BYTES", 200 * 1024 * 1024),
    allowPremiumTools: true,
  },
};

export const PLAN_PRICES: Record<PlanTier, { monthly: string; label: string }> = {
  FREE: { monthly: "$0", label: "Free" },
  PREMIUM: { monthly: "$19", label: "Premium" },
};
