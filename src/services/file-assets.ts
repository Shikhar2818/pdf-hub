import { prisma } from "@/lib/prisma";

export async function createInputFileAsset(params: {
  userId: string;
  jobId: string;
  toolSlug: string;
  file: File;
}) {
  return prisma.fileAsset.create({
    data: {
      userId: params.userId,
      jobId: params.jobId,
      storageDriver: process.env.STORAGE_DRIVER || "worker-temp",
      storageKey: `worker-input/${params.jobId}/${params.file.name}`,
      filename: params.file.name,
      mimeType: params.file.type || "application/octet-stream",
      byteSize: params.file.size,
      isTemporary: true,
      retentionAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      metadata: { toolSlug: params.toolSlug, kind: "input" },
    },
  });
}

export async function createOutputFileAsset(params: {
  userId: string;
  jobId: string;
  toolSlug: string;
  filename: string;
  mimeType?: string | null;
}) {
  return prisma.fileAsset.create({
    data: {
      userId: params.userId,
      jobId: params.jobId,
      storageDriver: process.env.STORAGE_DRIVER || "worker-temp",
      storageKey: `worker-output/${params.jobId}/${params.filename}`,
      filename: params.filename,
      mimeType: params.mimeType || "application/octet-stream",
      byteSize: 0,
      isTemporary: true,
      retentionAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      metadata: { toolSlug: params.toolSlug, kind: "output" },
    },
  });
}

export async function markAssetDeleted(id: string) {
  return prisma.fileAsset.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
