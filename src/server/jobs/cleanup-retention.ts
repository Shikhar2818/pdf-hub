import { prisma } from "@/lib/prisma";

export async function cleanupExpiredAssets(limit = 200) {
  const expired = await prisma.fileAsset.findMany({
    where: {
      deletedAt: null,
      retentionAt: { lte: new Date() },
    },
    take: limit,
    orderBy: { retentionAt: "asc" },
  });
  if (!expired.length) return { scanned: 0, updated: 0 };
  const ids = expired.map((asset) => asset.id);
  await prisma.fileAsset.updateMany({
    where: { id: { in: ids } },
    data: { deletedAt: new Date() },
  });
  return { scanned: expired.length, updated: ids.length };
}
