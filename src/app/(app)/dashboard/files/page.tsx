import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { requireDashboardUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { DeleteFileButton } from "./files-client";

export const metadata: Metadata = {
  title: `Files · ${siteConfig.name}`,
};

export default async function FilesPage() {
  const user = await requireDashboardUser("/dashboard/files");
  const files = await prisma.fileAsset.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Files</h1>
        <p className="text-[var(--muted-foreground)]">
          Files are linked to your account and retained based on lifecycle rules.
        </p>
      </div>
      <Card className="border-[var(--border)] bg-[var(--card)]/60">
        <CardHeader>
          <CardTitle>Object library</CardTitle>
          <CardDescription>Uploads and generated outputs with retention visibility.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--muted-foreground)]">
          {files.length === 0 ? (
            <p>No files yet. Process a document and your artifacts appear here.</p>
          ) : (
            files.map((file) => (
              <div key={file.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3">
                <div>
                  <p className="font-medium text-[var(--foreground)]">{file.filename}</p>
                  <p className="text-xs">
                    {(file.byteSize / 1024 / 1024).toFixed(2)} MB · {file.mimeType}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{file.isTemporary ? "Temporary" : "Saved"}</Badge>
                  <DeleteFileButton fileId={file.id} />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
