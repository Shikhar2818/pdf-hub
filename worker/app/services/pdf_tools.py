"""PDF tool implementations (pypdf + PyMuPDF)."""

from __future__ import annotations

import io
import shutil
import subprocess
import zipfile
from pathlib import Path

import fitz  # PyMuPDF
from pypdf import PdfReader, PdfWriter
from PIL import Image

from app.core.errors import ToolError, ValidationError
from app.services.context import ToolContext


def _one_pdf(ctx: ToolContext) -> Path:
    if len(ctx.input_paths) != 1:
        raise ValidationError("Exactly one PDF file is required")
    return ctx.input_paths[0]


def _many_pdf(ctx: ToolContext, min_n: int = 1) -> list[Path]:
    if len(ctx.input_paths) < min_n:
        raise ValidationError(f"At least {min_n} PDF file(s) required")
    return ctx.input_paths


def run_merge_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    paths = _many_pdf(ctx, 2)
    writer = PdfWriter()
    for p in paths:
        reader = PdfReader(str(p))
        if reader.is_encrypted:
            raise ToolError("Encrypted PDFs must be unlocked before merge")
        for page in reader.pages:
            writer.add_page(page)
    out = ctx.work_dir / "merged.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "merged.pdf", "application/pdf"


def run_split_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    reader = PdfReader(str(src))
    if reader.is_encrypted:
        raise ToolError("Encrypted PDF must be unlocked first")
    every = bool(ctx.options.get("every_page", True))
    ranges = ctx.options.get("ranges")  # [[1,3],[5,7]] 1-indexed inclusive

    parts: list[tuple[str, bytes]] = []
    if every and not ranges:
        for i, page in enumerate(reader.pages):
            w = PdfWriter()
            w.add_page(page)
            buf = io.BytesIO()
            w.write(buf)
            parts.append((f"page-{i + 1:04d}.pdf", buf.getvalue()))
    elif ranges:
        for idx, pair in enumerate(ranges):
            if len(pair) != 2:
                raise ValidationError("Each range must be [start, end] (1-indexed)")
            a, b = int(pair[0]), int(pair[1])
            if a < 1 or b < a:
                raise ValidationError("Invalid page range")
            w = PdfWriter()
            for pno in range(a - 1, min(b, len(reader.pages))):
                w.add_page(reader.pages[pno])
            buf = io.BytesIO()
            w.write(buf)
            parts.append((f"split-{idx + 1:02d}.pdf", buf.getvalue()))
    else:
        raise ValidationError("Provide every_page or ranges")

    zpath = ctx.work_dir / "split-output.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as zf:
        for name, data in parts:
            zf.writestr(name, data)
    return zpath, "split-output.zip", "application/zip"


def run_remove_pages(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    pages = ctx.options.get("pages")
    if not pages or not isinstance(pages, list):
        raise ValidationError("options.pages must be a list of 1-based page numbers to remove")
    remove_set = {int(p) for p in pages}
    reader = PdfReader(str(src))
    if reader.is_encrypted:
        raise ToolError("Encrypted PDF must be unlocked first")
    writer = PdfWriter()
    for i, page in enumerate(reader.pages):
        if (i + 1) not in remove_set:
            writer.add_page(page)
    if len(writer.pages) == 0:
        raise ToolError("Cannot remove all pages")
    out = ctx.work_dir / "removed.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "removed.pdf", "application/pdf"


def run_extract_pages(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    pages = ctx.options.get("pages")
    if not pages or not isinstance(pages, list):
        raise ValidationError("options.pages must be a list of 1-based page numbers to keep")
    keep = {int(p) for p in pages}
    reader = PdfReader(str(src))
    if reader.is_encrypted:
        raise ToolError("Encrypted PDF must be unlocked first")
    writer = PdfWriter()
    for i, page in enumerate(reader.pages):
        if (i + 1) in keep:
            writer.add_page(page)
    if len(writer.pages) == 0:
        raise ToolError("No pages selected")
    out = ctx.work_dir / "extracted.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "extracted.pdf", "application/pdf"


def run_organize_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    order = ctx.options.get("order")
    if not order or not isinstance(order, list):
        raise ValidationError("options.order must be a list of 1-based page indices in new order")
    reader = PdfReader(str(src))
    if reader.is_encrypted:
        raise ToolError("Encrypted PDF must be unlocked first")
    n = len(reader.pages)
    new_order = [int(p) for p in order]
    if sorted(new_order) != list(range(1, n + 1)):
        raise ValidationError("order must be a permutation of all pages")
    writer = PdfWriter()
    for p in new_order:
        writer.add_page(reader.pages[p - 1])
    out = ctx.work_dir / "organized.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "organized.pdf", "application/pdf"


def run_compress_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    reader = PdfReader(str(src))
    if reader.is_encrypted:
        raise ToolError("Encrypted PDF must be unlocked first")
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    out = ctx.work_dir / "compressed.pdf"
    with out.open("wb") as f:
        writer.write(f)
    # Note: deeper compression (image re-encoding) needs Ghostscript — see README
    return out, "compressed.pdf", "application/pdf"


def run_rotate_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    angle = int(ctx.options.get("angle", 90))
    if angle not in (90, 180, 270):
        raise ValidationError("angle must be 90, 180, or 270")
    page_spec = ctx.options.get("pages", "all")
    reader = PdfReader(str(src))
    if reader.is_encrypted:
        raise ToolError("Encrypted PDF must be unlocked first")
    writer = PdfWriter()
    for i, page in enumerate(reader.pages):
        if page_spec == "all" or (isinstance(page_spec, list) and (i + 1) in page_spec):
            page.rotate(angle)
        writer.add_page(page)
    out = ctx.work_dir / "rotated.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "rotated.pdf", "application/pdf"


def run_add_watermark(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    text = str(ctx.options.get("text") or "DRAFT")
    fontsize = max(18, min(72, int(ctx.options.get("font_size", 44))))
    doc = fitz.open(str(src))
    for page in doc:
        rc = page.rect
        # Centered light gray stamp (vector text; opacity via light color)
        page.insert_textbox(
            fitz.Rect(rc.x0, rc.y0 + rc.height * 0.4, rc.x1, rc.y0 + rc.height * 0.6),
            text,
            fontsize=fontsize,
            color=(0.75, 0.75, 0.75),
            align=fitz.TEXT_ALIGN_CENTER,
        )
    out = ctx.work_dir / "watermarked.pdf"
    doc.save(out.as_posix(), garbage=4, deflate=True)
    doc.close()
    return out, "watermarked.pdf", "application/pdf"


def run_add_page_numbers(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    start = int(ctx.options.get("start", 1))
    position = str(ctx.options.get("position", "bottom-center"))
    doc = fitz.open(str(src))
    for i, page in enumerate(doc):
        label = str(start + i)
        rect = page.rect
        if position == "bottom-center":
            p = fitz.Point(rect.width / 2 - 10, rect.y1 - 24)
        elif position == "bottom-right":
            p = fitz.Point(rect.x1 - 80, rect.y1 - 24)
        else:
            p = fitz.Point(36, rect.y1 - 24)
        page.insert_text(p, label, fontsize=10, color=(0, 0, 0))
    out = ctx.work_dir / "numbered.pdf"
    doc.save(out.as_posix(), garbage=4, deflate=True)
    doc.close()
    return out, "numbered.pdf", "application/pdf"


def run_protect_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    user_pwd = str(ctx.options.get("user_password") or "")
    owner_pwd = str(ctx.options.get("owner_password") or user_pwd)
    if not user_pwd:
        raise ValidationError("user_password is required")
    reader = PdfReader(str(src))
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    writer.encrypt(user_password=user_pwd, owner_password=owner_pwd)
    out = ctx.work_dir / "protected.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "protected.pdf", "application/pdf"


def run_unlock_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    password = str(ctx.options.get("password") or "")
    reader = PdfReader(str(src))
    if not reader.is_encrypted:
        raise ToolError("PDF is not encrypted")
    ok = reader.decrypt(password)
    if not ok:
        raise ToolError("Incorrect password")
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    out = ctx.work_dir / "unlocked.pdf"
    with out.open("wb") as f:
        writer.write(f)
    return out, "unlocked.pdf", "application/pdf"


def run_pdf_to_jpg(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    dpi = int(ctx.options.get("dpi", 150))
    pages_opt = ctx.options.get("pages", "all")
    doc = fitz.open(str(src))
    zoom = dpi / 72
    mat = fitz.Matrix(zoom, zoom)
    files: list[tuple[str, bytes]] = []
    indices = range(doc.page_count) if pages_opt == "all" else [int(p) - 1 for p in pages_opt]
    for i in indices:
        if i < 0 or i >= doc.page_count:
            continue
        page = doc.load_page(i)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        files.append((f"page-{i + 1:04d}.jpg", pix.tobytes("jpg")))
    doc.close()
    if not files:
        raise ToolError("No pages rendered")
    zpath = ctx.work_dir / "pages.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as zf:
        for name, data in files:
            zf.writestr(name, data)
    return zpath, "pages.zip", "application/zip"


def run_jpg_to_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    paths = ctx.input_paths
    if len(paths) < 1:
        raise ValidationError("At least one image is required")
    images = [Image.open(p).convert("RGB") for p in paths]
    out = ctx.work_dir / "images.pdf"
    images[0].save(
        out.as_posix(),
        save_all=True,
        append_images=images[1:],
        resolution=100.0,
    )
    for im in images:
        im.close()
    return out, "images.pdf", "application/pdf"


def run_crop_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    box = ctx.options.get("box")
    if not box or len(box) != 4:
        raise ValidationError("options.box must be [x0,y0,x1,y1] in PDF points (72 dpi)")
    x0, y0, x1, y1 = (float(box[0]), float(box[1]), float(box[2]), float(box[3]))
    doc = fitz.open(str(src))
    for page in doc:
        page.set_cropbox(fitz.Rect(x0, y0, x1, y1))
    out = ctx.work_dir / "cropped.pdf"
    doc.save(out.as_posix(), garbage=4, deflate=True)
    doc.close()
    return out, "cropped.pdf", "application/pdf"


def run_redact_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    src = _one_pdf(ctx)
    rects = ctx.options.get("rects")
    if not rects or not isinstance(rects, list):
        raise ValidationError('options.rects must be list of {page, rect: [x0,y0,x1,y1]}')
    doc = fitz.open(str(src))
    for item in rects:
        pno = int(item.get("page", 1)) - 1
        r = item.get("rect")
        if pno < 0 or pno >= doc.page_count or not r or len(r) != 4:
            raise ValidationError("Invalid redaction entry")
        page = doc.load_page(pno)
        rect = fitz.Rect(float(r[0]), float(r[1]), float(r[2]), float(r[3]))
        page.add_redact_annot(rect, fill=(0, 0, 0))
        page.apply_redactions()
    out = ctx.work_dir / "redacted.pdf"
    doc.save(out.as_posix(), garbage=4, deflate=True)
    doc.close()
    return out, "redacted.pdf", "application/pdf"


def run_ocr_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    """Prefer ocrmypdf CLI when installed; otherwise pytesseract per-page PDF layer."""
    src = _one_pdf(ctx)
    lang = str(ctx.options.get("language", "eng"))
    out = ctx.work_dir / "ocr.pdf"
    ocrm = shutil.which("ocrmypdf")
    if ocrm:
        cmd = [
            ocrm,
            "--skip-text",
            "--language",
            lang,
            src.as_posix(),
            out.as_posix(),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
        if proc.returncode != 0:
            raise ToolError(f"OCR failed: {proc.stderr[:500] or proc.stdout[:500]}")
        return out, "ocr.pdf", "application/pdf"

    try:
        import pytesseract
    except ImportError as e:
        raise ToolError(
            "Install ocrmypdf + Tesseract (recommended) or pip install pytesseract with Tesseract binary on PATH",
        ) from e

    doc = fitz.open(str(src))
    out_doc = fitz.open()
    for i in range(doc.page_count):
        page = doc.load_page(i)
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        img = Image.open(io.BytesIO(pix.tobytes("png")))
        pdf_bytes = pytesseract.image_to_pdf_or_hocr(img, extension="pdf", lang=lang)
        ocr_pdf = fitz.open("pdf", pdf_bytes)
        out_doc.insert_pdf(ocr_pdf)
        ocr_pdf.close()
        img.close()
    doc.close()
    out_doc.save(out.as_posix(), garbage=4, deflate=True)
    out_doc.close()
    return out, "ocr.pdf", "application/pdf"


# --- MVP-grade stubs (honest limitations) ---

def run_repair_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    """MVP: rewrite through pypdf (recovers some cross-ref issues)."""
    src = _one_pdf(ctx)
    reader = PdfReader(str(src), strict=False)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    out = ctx.work_dir / "repaired.pdf"
    with out.open("wb") as f:
        writer.write(f)
    # MVP: may not fix all structural damage — see worker README
    return out, "repaired.pdf", "application/pdf"


def run_compare_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "Compare PDF is MVP: integrate diff-pdf or visual compare in a later phase",
        code="NOT_IMPLEMENTED",
    )


def run_sign_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "Sign PDF requires PKCS#7 / trusted certificates — not implemented in this MVP",
        code="NOT_IMPLEMENTED",
    )


def run_edit_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "Rich PDF editing needs layout engine — use watermark/page tools or external editor",
        code="NOT_IMPLEMENTED",
    )


def run_scan_to_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    # treat uploaded images as scan pages
    return run_jpg_to_pdf(ctx)


def run_html_to_pdf(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "HTML to PDF MVP: use headless Chromium/weasyprint service (not bundled here)",
        code="NOT_IMPLEMENTED",
    )


def run_pdf_to_pdfa(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "PDF/A conversion MVP: use Ghostscript/pdfaPilot in production pipeline",
        code="NOT_IMPLEMENTED",
    )


def run_pdf_to_word(ctx: ToolContext) -> tuple[Path, str, str]:
    """MVP: extract plain text as .txt (not a real DOCX)."""
    src = _one_pdf(ctx)
    doc = fitz.open(str(src))
    text = "\n\n".join(doc.load_page(i).get_text("text") for i in range(doc.page_count))
    doc.close()
    out = ctx.work_dir / "extracted.txt"
    out.write_text(text, encoding="utf-8")
    return out, "extracted.txt", "text/plain; charset=utf-8"


def run_pdf_to_powerpoint(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "PDF to PowerPoint MVP: export page images and assemble pptx with python-pptx (future)",
        code="MVP_LIMITED",
    )


def run_pdf_to_excel(ctx: ToolContext) -> tuple[Path, str, str]:
    raise ToolError(
        "PDF to Excel MVP: table extraction needs Camelot/tabula (future)",
        code="MVP_LIMITED",
    )
