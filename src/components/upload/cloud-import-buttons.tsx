"use client";

import { Cloud, FolderOpen, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sources = [
  { id: "drive", label: "Google Drive", icon: HardDrive },
  { id: "dropbox", label: "Dropbox", icon: Cloud },
  { id: "onedrive", label: "OneDrive", icon: FolderOpen },
] as const;

export function CloudImportButtons({
  className,
  disabled,
}: {
  className?: string;
  disabled?: boolean;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {sources.map(({ id, label, icon: Icon }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className="rounded-xl border-dashed"
          onClick={() => {
            /* Scaffold: wire OAuth + picker in a later phase */
          }}
        >
          <Icon className="h-4 w-4 text-[var(--muted-foreground)]" />
          {label}
        </Button>
      ))}
    </div>
  );
}
