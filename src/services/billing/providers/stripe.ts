import type { BillingProvider, CheckoutSessionResult, PortalSessionResult } from "../billing.service";

export class StripeBillingProvider implements BillingProvider {
  async createCheckoutSession(userId: string): Promise<CheckoutSessionResult> {
    void userId;
    throw new Error("Stripe checkout not enabled. Set STRIPE_SECRET_KEY and wire real implementation.");
  }

  async createPortalSession(userId: string): Promise<PortalSessionResult> {
    void userId;
    throw new Error("Stripe portal not enabled. Set STRIPE_SECRET_KEY and wire real implementation.");
  }

  async handleWebhook(payload: string, signature?: string): Promise<{ received: boolean }> {
    void payload;
    void signature;
    throw new Error("Stripe webhook not enabled.");
  }
}
