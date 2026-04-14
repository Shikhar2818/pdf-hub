import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/guards";
import { failure, success, type ApiResponse } from "@/lib/server/api";

type ProfilePayload = {
  name: string | null;
  displayName: string | null;
  timezone: string;
};

export async function GET() {
  try {
    const user = await requireUser();
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
    });
    return NextResponse.json(
      success<ProfilePayload>({
        name: user.name ?? null,
        displayName: profile?.displayName ?? null,
        timezone: profile?.timezone ?? "UTC",
      }) satisfies ApiResponse<ProfilePayload>,
    );
  } catch {
    return NextResponse.json(failure("Unauthorized", "UNAUTHORIZED"), { status: 401 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as {
      name?: string;
      displayName?: string;
      timezone?: string;
    };
    const name = body.name?.trim() || null;
    const displayName = body.displayName?.trim() || null;
    const timezone = body.timezone?.trim() || "UTC";
    await prisma.user.update({
      where: { id: user.id },
      data: { name },
    });
    await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: { displayName, timezone },
      create: { userId: user.id, displayName, timezone },
    });
    return NextResponse.json(success({ saved: true }));
  } catch (error) {
    const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json(failure("Unable to update profile"), { status });
  }
}
