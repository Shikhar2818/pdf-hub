import { PLAN_LIMITS, type PlanTier } from "@/config/plans";
import { TOOLS_BY_SLUG } from "@/config/tools";

export function resolvePlanTier(user: { planTier?: string | null; role?: string | null }): PlanTier {
  if (user.role === "ADMIN" || user.role === "PRO" || user.planTier === "PREMIUM") {
    return "PREMIUM";
  }
  return "FREE";
}

export function maxUploadBytes(user: { planTier?: string | null; role?: string | null }) {
  const tier = resolvePlanTier(user);
  return PLAN_LIMITS[tier].maxUploadBytes;
}

export function canUseAi(user: { planTier?: string | null; role?: string | null }) {
  return resolvePlanTier(user) === "PREMIUM";
}

export function canUseOcr(user: { planTier?: string | null; role?: string | null }) {
  return resolvePlanTier(user) === "PREMIUM";
}

export function canUseTool(user: { planTier?: string | null; role?: string | null }, toolSlug: string) {
  const tool = TOOLS_BY_SLUG[toolSlug];
  if (!tool?.premium) return true;
  return resolvePlanTier(user) === "PREMIUM";
}
