"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl space-y-3 rounded-xl border border-[var(--border)] p-6">
      <h2 className="text-xl font-semibold">Could not load dashboard</h2>
      <p className="text-sm text-[var(--muted-foreground)]">
        Something failed while loading account data. Try again.
      </p>
      <Button onClick={reset}>Retry</Button>
    </div>
  );
}
