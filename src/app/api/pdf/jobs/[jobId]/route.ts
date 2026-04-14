import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { createOutputFileAsset } from "@/services/file-assets";
import { workerDeleteJob, workerGetJob } from "@/lib/pdf-worker/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ jobId: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { jobId } = await params;
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const job = await prisma.processingJob.findFirst({
    where: { id: jobId, userId: user.id },
    select: { id: true, toolSlug: true, userId: true, status: true },
  });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  try {
    const status = await workerGetJob(jobId);
    const mappedStatus =
      status.status === "processing"
        ? "RUNNING"
        : status.status === "completed"
          ? "COMPLETED"
          : status.status === "failed"
            ? "FAILED"
            : "PENDING";
    await prisma.processingJob.update({
      where: { id: jobId },
      data: {
        status: mappedStatus,
        error: status.error ?? null,
        outputKey: status.download_filename ?? null,
        metadata: {
          progress: status.progress ?? 0,
          workerStatus: status.status,
          workerMessage: status.message ?? null,
        },
      },
    });
    await prisma.toolRun.updateMany({
      where: { jobId },
      data: {
        status: mappedStatus,
        completedAt: status.status === "completed" || status.status === "failed" ? new Date() : null,
      },
    });
    if (status.status === "completed" && status.download_filename) {
      const existing = await prisma.fileAsset.findFirst({
        where: {
          jobId,
          metadata: { path: ["kind"], equals: "output" },
        },
        select: { id: true },
      });
      if (!existing) {
        await createOutputFileAsset({
          userId: user.id,
          jobId,
          toolSlug: job.toolSlug,
          filename: status.download_filename,
          mimeType: status.download_mime,
        });
      }
    }
    return NextResponse.json(status);
  } catch {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { jobId } = await params;
  let user;
  try {
    user = await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const job = await prisma.processingJob.findFirst({
    where: { id: jobId, userId: user.id },
    select: { id: true },
  });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  try {
    await workerDeleteJob(jobId);
    await prisma.processingJob.update({
      where: { id: jobId },
      data: { status: "CANCELLED" },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete job" }, { status: 502 });
  }
}
