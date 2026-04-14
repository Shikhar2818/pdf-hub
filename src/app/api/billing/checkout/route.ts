import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { getBillingService } from "@/services/billing/billing.service";

export async function POST() {
  try {
    const user = await requireUser();
    const billing = getBillingService();
    const session = await billing.createCheckoutSession(user.id);
    return NextResponse.json({ ok: true, url: session.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout unavailable";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
