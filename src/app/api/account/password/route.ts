import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/guards";
import { failure, success } from "@/lib/server/api";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const currentPassword = body.currentPassword ?? "";
    const newPassword = body.newPassword ?? "";
    if (newPassword.length < 8) {
      return NextResponse.json(failure("New password must be at least 8 characters."), { status: 400 });
    }
    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!record?.passwordHash) {
      return NextResponse.json(failure("Password login is not enabled for this account."), {
        status: 400,
      });
    }
    const ok = await compare(currentPassword, record.passwordHash);
    if (!ok) {
      return NextResponse.json(failure("Current password is incorrect."), { status: 400 });
    }
    const passwordHash = await hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
    return NextResponse.json(success({ saved: true }));
  } catch {
    return NextResponse.json(failure("Unauthorized", "UNAUTHORIZED"), { status: 401 });
  }
}
