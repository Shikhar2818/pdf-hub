"""Maps tool_slug -> handler. Handlers are sync except AI tools (async)."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

from app.services import pdf_tools
from app.services.ai_tools import run_ai_summarizer, run_translate_pdf
from app.services import office_mvp
from app.services.context import ToolContext

ToolHandler = Callable[..., Any]

SYNC_TOOLS: dict[str, ToolHandler] = {
    "merge-pdf": pdf_tools.run_merge_pdf,
    "split-pdf": pdf_tools.run_split_pdf,
    "remove-pages": pdf_tools.run_remove_pages,
    "extract-pages": pdf_tools.run_extract_pages,
    "organize-pdf": pdf_tools.run_organize_pdf,
    "compress-pdf": pdf_tools.run_compress_pdf,
    "rotate-pdf": pdf_tools.run_rotate_pdf,
    "add-watermark": pdf_tools.run_add_watermark,
    "add-page-numbers": pdf_tools.run_add_page_numbers,
    "protect-pdf": pdf_tools.run_protect_pdf,
    "unlock-pdf": pdf_tools.run_unlock_pdf,
    "pdf-to-jpg": pdf_tools.run_pdf_to_jpg,
    "jpg-to-pdf": pdf_tools.run_jpg_to_pdf,
    "ocr-pdf": pdf_tools.run_ocr_pdf,
    "crop-pdf": pdf_tools.run_crop_pdf,
    "redact-pdf": pdf_tools.run_redact_pdf,
    "repair-pdf": pdf_tools.run_repair_pdf,
    "compare-pdf": pdf_tools.run_compare_pdf,
    "sign-pdf": pdf_tools.run_sign_pdf,
    "edit-pdf": pdf_tools.run_edit_pdf,
    "scan-to-pdf": pdf_tools.run_scan_to_pdf,
    "html-to-pdf": pdf_tools.run_html_to_pdf,
    "pdf-to-pdfa": pdf_tools.run_pdf_to_pdfa,
    "pdf-to-word": pdf_tools.run_pdf_to_word,
    "pdf-to-powerpoint": pdf_tools.run_pdf_to_powerpoint,
    "pdf-to-excel": pdf_tools.run_pdf_to_excel,
    "word-to-pdf": office_mvp.run_word_to_pdf,
    "powerpoint-to-pdf": office_mvp.run_powerpoint_to_pdf,
    "excel-to-pdf": office_mvp.run_excel_to_pdf,
}

ASYNC_TOOLS: dict[str, Callable[..., Awaitable[tuple[Path, str, str]]]] = {
    "ai-summarizer": run_ai_summarizer,
    "translate-pdf": run_translate_pdf,
}


def get_handler(tool_slug: str) -> ToolHandler | None:
    if tool_slug in ASYNC_TOOLS:
        return ASYNC_TOOLS[tool_slug]
    return SYNC_TOOLS.get(tool_slug)


def is_async_handler(tool_slug: str) -> bool:
    return tool_slug in ASYNC_TOOLS
