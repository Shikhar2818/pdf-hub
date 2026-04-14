import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { markAssetDeleted } from "@/services/file-assets";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ fileId: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const { fileId } = await params;
  try {
    const user = await requireUser();
    const file = await prisma.fileAsset.findFirst({
      where: { id: fileId, userId: user.id, deletedAt: null },
      select: { id: true },
    });
    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    await markAssetDeleted(file.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
