import { NextResponse } from "next/server";

/**
 * Lightweight health check for load balancers & uptime monitors.
 */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "pdf-hub",
    timestamp: new Date().toISOString(),
  });
}
