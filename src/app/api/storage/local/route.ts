import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/guards";
import { readLocalStorageObject } from "@/services/storage/local-storage.service";

export async function GET(request: Request) {
  try {
    await requireUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const key = new URL(request.url).searchParams.get("key");
  if (!key) {
    return NextResponse.json({ error: "Missing key" }, { status: 400 });
  }
  try {
    const body = await readLocalStorageObject(key);
    return new NextResponse(body, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
