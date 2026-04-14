/**
 * Upload + default options for wiring tool pages to the PDF worker.
 */

export type ToolUploadMode = {
  accept: string;
  multiple: boolean;
  minFiles: number;
  maxFiles: number;
};

const defaultPdf: ToolUploadMode = {
  accept: "application/pdf,.pdf",
  multiple: false,
  minFiles: 1,
  maxFiles: 1,
};

const mergeMode: ToolUploadMode = {
  accept: "application/pdf,.pdf",
  multiple: true,
  minFiles: 2,
  maxFiles: 20,
};

const imageMode: ToolUploadMode = {
  accept: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
  multiple: true,
  minFiles: 1,
  maxFiles: 20,
};

export function getToolUploadMode(toolSlug: string): ToolUploadMode {
  if (toolSlug === "merge-pdf") return mergeMode;
  if (toolSlug === "jpg-to-pdf" || toolSlug === "scan-to-pdf") return imageMode;
  return defaultPdf;
}

export type ToolFormState = {
  password?: string;
  userPassword?: string;
  ownerPassword?: string;
  watermarkText?: string;
  rotateAngle?: number;
  pagesInput?: string;
  orderInput?: string;
  targetLang?: string;
  ocrLanguage?: string;
  redactPage?: number;
  redactRect?: string;
  cropBox?: string;
  splitEveryPage?: boolean;
  dpi?: number;
};

export function buildToolOptions(toolSlug: string, form: ToolFormState): Record<string, unknown> {
  switch (toolSlug) {
    case "split-pdf":
      return form.splitEveryPage === false && form.pagesInput?.trim()
        ? { every_page: false, ranges: parseRanges(form.pagesInput) }
        : { every_page: true };
    case "remove-pages":
    case "extract-pages":
      return { pages: parsePageList(form.pagesInput) };
    case "organize-pdf":
      return { order: parsePageList(form.orderInput || form.pagesInput) };
    case "rotate-pdf":
      return { angle: form.rotateAngle ?? 90, pages: "all" };
    case "add-watermark":
      return { text: form.watermarkText || "DRAFT", font_size: 44 };
    case "add-page-numbers":
      return { start: 1, position: "bottom-center" };
    case "protect-pdf":
      return {
        user_password: form.userPassword || "",
        owner_password: form.ownerPassword || form.userPassword || "",
      };
    case "unlock-pdf":
      return { password: form.password || "" };
    case "pdf-to-jpg":
      return { dpi: form.dpi ?? 150, pages: "all" };
    case "ocr-pdf":
      return { language: form.ocrLanguage || "eng" };
    case "crop-pdf": {
      const box = parseBox(form.cropBox);
      return box ? { box } : { box: [36, 36, 400, 400] };
    }
    case "redact-pdf": {
      const rect = parseBox(form.redactRect);
      const page = form.redactPage ?? 1;
      if (!rect) return { rects: [{ page, rect: [50, 50, 200, 80] }] };
      return { rects: [{ page, rect }] };
    }
    case "translate-pdf":
      return { target_lang: form.targetLang || "es" };
    case "ai-summarizer":
      return { max_tokens: 900 };
    default:
      return {};
  }
}

function parsePageList(raw?: string): number[] {
  if (!raw?.trim()) return [1];
  return raw
    .split(/[\s,]+/)
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !Number.isNaN(n) && n > 0);
}

function parseRanges(raw: string): number[][] {
  const parts = raw.split(";").map((p) => p.trim()).filter(Boolean);
  const out: number[][] = [];
  for (const p of parts) {
    const [a, b] = p.split("-").map((x) => parseInt(x.trim(), 10));
    if (!Number.isNaN(a) && !Number.isNaN(b)) out.push([a, b]);
  }
  return out.length ? out : [[1, 1]];
}

function parseBox(raw?: string): number[] | null {
  if (!raw?.trim()) return null;
  const nums = raw.split(/[\s,]+/).map((x) => parseFloat(x.trim()));
  if (nums.length === 4 && nums.every((n) => !Number.isNaN(n))) return nums;
  return null;
}
