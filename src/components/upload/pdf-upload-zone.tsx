"use client";

import { FileUp, Loader2 } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PdfUploadZoneProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  isDragging?: boolean;
  isBusy?: boolean;
  onFilesSelected: (files: FileList | null) => void;
  className?: string;
  hint?: string;
  /** For external "Select file" triggers (e.g. hero CTA). */
  inputId?: string;
}

export function PdfUploadZone({
  accept = "application/pdf,.pdf",
  multiple = true,
  disabled,
  isDragging,
  isBusy,
  onFilesSelected,
  className,
  hint = "PDF up to 200MB · Bank-grade TLS in transit",
  inputId = "pdf-upload-input",
}: PdfUploadZoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalDrag, setInternalDrag] = React.useState(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setInternalDrag(false);
    if (disabled || isBusy) return;
    onFilesSelected(e.dataTransfer.files);
  };

  return (
    <div
      className={cn(
        "relative flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200",
        internalDrag || isDragging
          ? "border-[var(--primary)] bg-[var(--primary)]/5 shadow-[var(--shadow-md)]"
          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]/40 hover:shadow-[var(--shadow-sm)]",
        (disabled || isBusy) && "pointer-events-none opacity-60",
        className,
      )}
      onDragEnter={(e) => {
        e.preventDefault();
        setInternalDrag(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setInternalDrag(false)}
      onDrop={onDrop}
    >
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled || isBusy}
        onChange={(e) => onFilesSelected(e.target.files)}
      />
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)]">
        {isBusy ? (
          <Loader2 className="h-7 w-7 animate-spin" />
        ) : (
          <FileUp className="h-7 w-7" />
        )}
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-[var(--foreground)]">
          Drop files here or browse
        </p>
        <p className="text-sm text-[var(--muted-foreground)]">{hint}</p>
      </div>
      <Button
        type="button"
        variant="secondary"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || isBusy}
      >
        Select files
      </Button>
    </div>
  );
}
