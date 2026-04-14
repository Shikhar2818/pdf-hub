"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ToolFormState } from "@/config/tool-processing";

export function ToolExtraFields({
  toolSlug,
  value,
  onChange,
}: {
  toolSlug: string;
  value: ToolFormState;
  onChange: (v: ToolFormState) => void;
}) {
  const set = (patch: Partial<ToolFormState>) => onChange({ ...value, ...patch });

  if (
    toolSlug === "remove-pages" ||
    toolSlug === "extract-pages" ||
    toolSlug === "organize-pdf"
  ) {
    return (
      <div className="space-y-2">
        <Label htmlFor="pagesInput">
          {toolSlug === "organize-pdf" ? "New page order (comma-separated)" : "Pages (1-based)"}
        </Label>
        <Input
          id="pagesInput"
          placeholder={toolSlug === "organize-pdf" ? "e.g. 3,1,2" : "e.g. 1,3,5"}
          value={value.pagesInput ?? ""}
          onChange={(e) => set({ pagesInput: e.target.value })}
        />
      </div>
    );
  }

  if (toolSlug === "split-pdf") {
    return (
      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={value.splitEveryPage !== false}
            onChange={(e) => set({ splitEveryPage: e.target.checked })}
          />
          One PDF per page
        </label>
        {value.splitEveryPage === false ? (
          <div className="space-y-2">
            <Label htmlFor="ranges">Ranges (1-based, use ; between ranges)</Label>
            <Input
              id="ranges"
              placeholder="e.g. 1-3;5-7"
              value={value.pagesInput ?? ""}
              onChange={(e) => set({ pagesInput: e.target.value })}
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (toolSlug === "rotate-pdf") {
    return (
      <div className="space-y-2">
        <Label htmlFor="angle">Rotation</Label>
        <select
          id="angle"
          className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
          value={String(value.rotateAngle ?? 90)}
          onChange={(e) => set({ rotateAngle: parseInt(e.target.value, 10) })}
        >
          <option value="90">90°</option>
          <option value="180">180°</option>
          <option value="270">270°</option>
        </select>
      </div>
    );
  }

  if (toolSlug === "add-watermark") {
    return (
      <div className="space-y-2">
        <Label htmlFor="wm">Watermark text</Label>
        <Input
          id="wm"
          value={value.watermarkText ?? "DRAFT"}
          onChange={(e) => set({ watermarkText: e.target.value })}
        />
      </div>
    );
  }

  if (toolSlug === "protect-pdf") {
    return (
      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="up">User password</Label>
          <Input
            id="up"
            type="password"
            autoComplete="new-password"
            value={value.userPassword ?? ""}
            onChange={(e) => set({ userPassword: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="op">Owner password (optional)</Label>
          <Input
            id="op"
            type="password"
            autoComplete="new-password"
            value={value.ownerPassword ?? ""}
            onChange={(e) => set({ ownerPassword: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (toolSlug === "unlock-pdf") {
    return (
      <div className="space-y-2">
        <Label htmlFor="pw">PDF password</Label>
        <Input
          id="pw"
          type="password"
          value={value.password ?? ""}
          onChange={(e) => set({ password: e.target.value })}
        />
      </div>
    );
  }

  if (toolSlug === "pdf-to-jpg") {
    return (
      <div className="space-y-2">
        <Label htmlFor="dpi">DPI</Label>
        <Input
          id="dpi"
          type="number"
          min={72}
          max={300}
          value={value.dpi ?? 150}
          onChange={(e) => set({ dpi: parseInt(e.target.value, 10) || 150 })}
        />
      </div>
    );
  }

  if (toolSlug === "ocr-pdf") {
    return (
      <div className="space-y-2">
        <Label htmlFor="lang">Tesseract language</Label>
        <Input
          id="lang"
          placeholder="eng"
          value={value.ocrLanguage ?? "eng"}
          onChange={(e) => set({ ocrLanguage: e.target.value })}
        />
      </div>
    );
  }

  if (toolSlug === "crop-pdf") {
    return (
      <div className="space-y-2">
        <Label htmlFor="crop">Crop box x0 y0 x1 y1 (points)</Label>
        <Input
          id="crop"
          placeholder="36 36 400 400"
          value={value.cropBox ?? ""}
          onChange={(e) => set({ cropBox: e.target.value })}
        />
      </div>
    );
  }

  if (toolSlug === "redact-pdf") {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="rp">Page</Label>
          <Input
            id="rp"
            type="number"
            min={1}
            value={value.redactPage ?? 1}
            onChange={(e) => set({ redactPage: parseInt(e.target.value, 10) || 1 })}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="rr">Rect x0 y0 x1 y1</Label>
          <Input
            id="rr"
            placeholder="50 50 200 80"
            value={value.redactRect ?? ""}
            onChange={(e) => set({ redactRect: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (toolSlug === "translate-pdf") {
    return (
      <div className="space-y-2">
        <Label htmlFor="tl">Target language code</Label>
        <Input
          id="tl"
          placeholder="es, fr, de…"
          value={value.targetLang ?? "es"}
          onChange={(e) => set({ targetLang: e.target.value })}
        />
      </div>
    );
  }

  return null;
}
