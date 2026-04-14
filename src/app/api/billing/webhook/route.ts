import { NextResponse } from "next/server";
import { getBillingService } from "@/services/billing/billing.service";

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature") ?? undefined;
  const billing = getBillingService();
  try {
    const result = await billing.handleWebhook(payload, signature);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook error";
    return NextResponse.json({ received: false, error: message }, { status: 400 });
  }
}
