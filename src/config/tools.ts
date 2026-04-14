import type { LucideIcon } from "lucide-react";
import {
  Code,
  Crop,
  Droplets,
  EyeOff,
  FileDown,
  FileMinus,
  FileOutput,
  FileType,
  GitCompare,
  GitMerge,
  Hash,
  Image,
  ImageDown,
  Languages,
  LayoutGrid,
  Lock,
  Minimize2,
  PenLine,
  PenTool,
  Presentation,
  RotateCw,
  ScanLine,
  ScanText,
  Scissors,
  Sheet,
  ShieldCheck,
  Sparkles,
  Unlock,
  Wrench,
} from "lucide-react";

export type ToolCategoryId =
  | "organize"
  | "optimize"
  | "convert-to-pdf"
  | "convert-from-pdf"
  | "edit"
  | "security"
  | "intelligence";

export interface ToolDefinition {
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  category: ToolCategoryId;
  categoryLabel: string;
  icon: LucideIcon;
  premium?: boolean;
}

export const TOOL_CATEGORIES: {
  id: ToolCategoryId;
  label: string;
  description: string;
}[] = [
  {
    id: "organize",
    label: "Organize PDF",
    description: "Reorder, split, and assemble documents with precision.",
  },
  {
    id: "optimize",
    label: "Optimize PDF",
    description: "Shrink files, recover damage, and unlock scanned text.",
  },
  {
    id: "convert-to-pdf",
    label: "Convert to PDF",
    description: "Turn office and image files into consistent PDFs.",
  },
  {
    id: "convert-from-pdf",
    label: "Convert from PDF",
    description: "Export PDFs into editable formats and image sets.",
  },
  {
    id: "edit",
    label: "Edit PDF",
    description: "Rotate, number, mark up, and fine-tune every page.",
  },
  {
    id: "security",
    label: "PDF Security",
    description: "Protect, sign, compare, and remove sensitive content.",
  },
  {
    id: "intelligence",
    label: "PDF Intelligence",
    description: "Summarize and translate without leaving your workflow.",
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDFs into one polished document.",
    longDescription:
      "Drag files in the order you need, preview the stack, and merge in seconds—ideal for packets, closing books, and appendices.",
    category: "organize",
    categoryLabel: "Organize PDF",
    icon: GitMerge,
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    description: "Extract chapters or ranges into separate files.",
    longDescription:
      "Split by page range, bookmarks, or every page—perfect for distributing sections without re-exporting from source apps.",
    category: "organize",
    categoryLabel: "Organize PDF",
    icon: Scissors,
  },
  {
    slug: "remove-pages",
    title: "Remove pages",
    description: "Delete unwanted pages while keeping the rest intact.",
    longDescription:
      "Remove blanks, duplicates, or confidential sheets with a visual page list before you export.",
    category: "organize",
    categoryLabel: "Organize PDF",
    icon: FileMinus,
  },
  {
    slug: "extract-pages",
    title: "Extract pages",
    description: "Pull specific pages into a new PDF instantly.",
    longDescription:
      "Select non-contiguous pages and export them as a standalone file without touching the original layout.",
    category: "organize",
    categoryLabel: "Organize PDF",
    icon: FileOutput,
  },
  {
    slug: "organize-pdf",
    title: "Organize PDF",
    description: "Reorder thumbnails and rebuild the flow visually.",
    longDescription:
      "Drag-and-drop page order, insert sections, and preview the final sequence before export.",
    category: "organize",
    categoryLabel: "Organize PDF",
    icon: LayoutGrid,
  },
  {
    slug: "scan-to-pdf",
    title: "Scan to PDF",
    description: "Turn phone or scanner captures into crisp PDFs.",
    longDescription:
      "Deskew, clean contrast, and assemble multi-page scans into a single archival-ready PDF.",
    category: "organize",
    categoryLabel: "Organize PDF",
    icon: ScanLine,
    premium: true,
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    description: "Shrink file size while keeping text sharp.",
    longDescription:
      "Choose balanced or strong compression profiles tuned for email, web, and long-term storage.",
    category: "optimize",
    categoryLabel: "Optimize PDF",
    icon: Minimize2,
  },
  {
    slug: "repair-pdf",
    title: "Repair PDF",
    description: "Recover corrupted or incomplete PDF structures.",
    longDescription:
      "Rebuild cross-references and streams when viewers fail to open legacy or truncated files.",
    category: "optimize",
    categoryLabel: "Optimize PDF",
    icon: Wrench,
  },
  {
    slug: "ocr-pdf",
    title: "OCR PDF",
    description: "Make scanned documents searchable and selectable.",
    longDescription:
      "Run high-accuracy OCR with language packs so you can copy, search, and redact real text.",
    category: "optimize",
    categoryLabel: "Optimize PDF",
    icon: ScanText,
    premium: true,
  },
  {
    slug: "jpg-to-pdf",
    title: "JPG to PDF",
    description: "Bundle images into a single lightweight PDF.",
    longDescription:
      "Preserve color profiles, set page size, and control ordering for photography and design handoffs.",
    category: "convert-to-pdf",
    categoryLabel: "Convert to PDF",
    icon: Image,
  },
  {
    slug: "word-to-pdf",
    title: "Word to PDF",
    description: "Export DOCX layouts to print-stable PDFs.",
    longDescription:
      "Retain headings, tables, and fonts so stakeholders see exactly what you approved in Word.",
    category: "convert-to-pdf",
    categoryLabel: "Convert to PDF",
    icon: FileType,
  },
  {
    slug: "powerpoint-to-pdf",
    title: "PowerPoint to PDF",
    description: "Share slides as universal PDF decks.",
    longDescription:
      "Flatten animations where needed and keep speaker notes private for executive-ready packs.",
    category: "convert-to-pdf",
    categoryLabel: "Convert to PDF",
    icon: Presentation,
  },
  {
    slug: "excel-to-pdf",
    title: "Excel to PDF",
    description: "Freeze spreadsheets into readable PDF grids.",
    longDescription:
      "Select worksheets, fit to page, and preserve gridlines for finance and operations reviews.",
    category: "convert-to-pdf",
    categoryLabel: "Convert to PDF",
    icon: Sheet,
  },
  {
    slug: "html-to-pdf",
    title: "HTML to PDF",
    description: "Render web pages and snippets as pixel-perfect PDFs.",
    longDescription:
      "Capture marketing pages, receipts, or help articles with consistent margins and headers.",
    category: "convert-to-pdf",
    categoryLabel: "Convert to PDF",
    icon: Code,
  },
  {
    slug: "pdf-to-jpg",
    title: "PDF to JPG",
    description: "Export each page as a high-resolution image.",
    longDescription:
      "Ideal for social, CMS uploads, and quick visual QA without native PDF support.",
    category: "convert-from-pdf",
    categoryLabel: "Convert from PDF",
    icon: ImageDown,
  },
  {
    slug: "pdf-to-word",
    title: "PDF to Word",
    description: "Convert text-heavy PDFs to editable DOCX.",
    longDescription:
      "Recover paragraphs and tables so legal and ops teams can iterate without retyping.",
    category: "convert-from-pdf",
    categoryLabel: "Convert from PDF",
    icon: FileDown,
  },
  {
    slug: "pdf-to-powerpoint",
    title: "PDF to PowerPoint",
    description: "Turn slide PDFs back into editable decks.",
    longDescription:
      "Great for refreshing branding on archived presentations or vendor slide dumps.",
    category: "convert-from-pdf",
    categoryLabel: "Convert from PDF",
    icon: Presentation,
  },
  {
    slug: "pdf-to-excel",
    title: "PDF to Excel",
    description: "Extract tables into structured spreadsheets.",
    longDescription:
      "Speed up modeling by moving tabular PDF data into Excel with column detection.",
    category: "convert-from-pdf",
    categoryLabel: "Convert from PDF",
    icon: Sheet,
  },
  {
    slug: "pdf-to-pdfa",
    title: "PDF to PDF/A",
    description: "Convert to archival PDF/A for long-term compliance.",
    longDescription:
      "Embed fonts, enforce color policies, and validate against archival profiles.",
    category: "convert-from-pdf",
    categoryLabel: "Convert from PDF",
    icon: ShieldCheck,
    premium: true,
  },
  {
    slug: "rotate-pdf",
    title: "Rotate PDF",
    description: "Fix sideways scans and mixed orientations.",
    longDescription:
      "Rotate entire documents or selected pages with a live thumbnail preview.",
    category: "edit",
    categoryLabel: "Edit PDF",
    icon: RotateCw,
  },
  {
    slug: "add-page-numbers",
    title: "Add page numbers",
    description: "Apply consistent numbering across sections.",
    longDescription:
      "Choose position, format, and starting index for briefs, manuals, and board decks.",
    category: "edit",
    categoryLabel: "Edit PDF",
    icon: Hash,
  },
  {
    slug: "add-watermark",
    title: "Add watermark",
    description: "Stamp drafts with text or image watermarks.",
    longDescription:
      "Control opacity, tiling, and scope to mark confidential or preview copies.",
    category: "edit",
    categoryLabel: "Edit PDF",
    icon: Droplets,
  },
  {
    slug: "crop-pdf",
    title: "Crop PDF",
    description: "Trim margins and focus on the content area.",
    longDescription:
      "Crop uniformly or per-page for scanned books, screenshots, and UI captures.",
    category: "edit",
    categoryLabel: "Edit PDF",
    icon: Crop,
  },
  {
    slug: "edit-pdf",
    title: "Edit PDF",
    description: "Tweak text and objects in a focused editor.",
    longDescription:
      "Lightweight edits for typos, dates, and annotations without returning to the source file.",
    category: "edit",
    categoryLabel: "Edit PDF",
    icon: PenLine,
    premium: true,
  },
  {
    slug: "unlock-pdf",
    title: "Unlock PDF",
    description: "Remove owner passwords you are authorized to clear.",
    longDescription:
      "Unlock printing and copying when policy allows—always respect document rights.",
    category: "security",
    categoryLabel: "PDF Security",
    icon: Unlock,
  },
  {
    slug: "protect-pdf",
    title: "Protect PDF",
    description: "Add passwords and restrict printing or copying.",
    longDescription:
      "Set open and permissions passwords with encryption suitable for client delivery.",
    category: "security",
    categoryLabel: "PDF Security",
    icon: Lock,
  },
  {
    slug: "sign-pdf",
    title: "Sign PDF",
    description: "Apply trusted electronic signatures.",
    longDescription:
      "Place signature blocks, initials, and dates with audit-friendly trails for contracts.",
    category: "security",
    categoryLabel: "PDF Security",
    icon: PenTool,
    premium: true,
  },
  {
    slug: "redact-pdf",
    title: "Redact PDF",
    description: "Permanently remove sensitive text and images.",
    longDescription:
      "Burn in redactions so hidden content cannot be recovered—built for privacy programs.",
    category: "security",
    categoryLabel: "PDF Security",
    icon: EyeOff,
    premium: true,
  },
  {
    slug: "compare-pdf",
    title: "Compare PDF",
    description: "Spot textual and visual differences between versions.",
    longDescription:
      "Highlight additions, removals, and layout shifts for legal and compliance reviews.",
    category: "security",
    categoryLabel: "PDF Security",
    icon: GitCompare,
    premium: true,
  },
  {
    slug: "ai-summarizer",
    title: "AI Summarizer",
    description: "Generate concise summaries of lengthy PDFs.",
    longDescription:
      "Extract key points, action items, and risks with models tuned for professional documents.",
    category: "intelligence",
    categoryLabel: "PDF Intelligence",
    icon: Sparkles,
    premium: true,
  },
  {
    slug: "translate-pdf",
    title: "Translate PDF",
    description: "Translate while preserving layout as much as possible.",
    longDescription:
      "Localize manuals and research packs with language pairs curated for business use.",
    category: "intelligence",
    categoryLabel: "PDF Intelligence",
    icon: Languages,
    premium: true,
  },
];

export const TOOLS_BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t])) as Record<
  string,
  ToolDefinition
>;

export const TOOL_SLUGS = TOOLS.map((t) => t.slug);

export function getRelatedTools(slug: string, limit = 4): ToolDefinition[] {
  const tool = TOOLS_BY_SLUG[slug];
  if (!tool) return [];
  return TOOLS.filter((t) => t.slug !== slug && t.category === tool.category).slice(
    0,
    limit,
  );
}
