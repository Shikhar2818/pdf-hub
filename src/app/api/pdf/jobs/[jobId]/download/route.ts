import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { workerFetchDownload } from "@/lib/pdf-worker/internal-fetch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ jobId: string }> };

export async function GET(request: Request, { params }: Params) {
  const { jobId } = await params;
  try {
    const user = await requireUser();
    const owned = await prisma.processingJob.findFirst({
      where: { id: jobId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "token required" }, { status: 400 });
  }

  try {
    const { response, filename, contentType } = await workerFetchDownload(jobId, token);
    if (!response.ok || !response.body) {
      return NextResponse.json({ error: "Download failed" }, { status: response.status });
    }
    const safeName = filename.replace(/[^a-zA-Z0-9._-]+/g, "_");
    const headers = new Headers();
    headers.set(
      "Content-Disposition",
      `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    );
    if (contentType) headers.set("Content-Type", contentType);
    return new NextResponse(response.body, { status: 200, headers });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Download error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
