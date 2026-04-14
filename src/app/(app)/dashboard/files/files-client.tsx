"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function DeleteFileButton({ fileId }: { fileId: string }) {
  const router = useRouter();
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={async () => {
        await fetch(`/api/account/files/${fileId}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      Delete
    </Button>
  );
}
