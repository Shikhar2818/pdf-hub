import { prisma } from "@/lib/prisma";

export type CheckoutSessionResult = { url: string };
export type PortalSessionResult = { url: string };

export interface BillingProvider {
  createCheckoutSession(userId: string): Promise<CheckoutSessionResult>;
  createPortalSession(userId: string): Promise<PortalSessionResult>;
  handleWebhook(payload: string, signature?: string): Promise<{ received: boolean }>;
}

class PlaceholderBillingProvider implements BillingProvider {
  async createCheckoutSession(userId: string) {
    await prisma.subscription.upsert({
      where: { id: `placeholder-${userId}` },
      update: {},
      create: {
        id: `placeholder-${userId}`,
        userId,
        provider: "STRIPE",
        status: "INCOMPLETE",
      },
    });
    return { url: "/dashboard/billing?checkout=placeholder" };
  }

  async createPortalSession() {
    return { url: "/dashboard/billing?portal=placeholder" };
  }

  async handleWebhook() {
    return { received: true };
  }
}

let cached: BillingProvider | null = null;

export function getBillingService(): BillingProvider {
  if (cached) return cached;
  cached = new PlaceholderBillingProvider();
  return cached;
}
