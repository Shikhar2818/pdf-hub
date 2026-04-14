"""MVP stubs for Office conversions (LibreOffice / dedicated microservice in production)."""

from typing import NoReturn

from app.core.errors import ToolError
from app.services.context import ToolContext


def run_word_to_pdf(_ctx: ToolContext) -> NoReturn:
    raise ToolError(
        "Word to PDF MVP: run LibreOffice headless or a dedicated conversion service (not bundled)",
        code="MVP_LIMITED",
    )


def run_powerpoint_to_pdf(_ctx: ToolContext) -> NoReturn:
    raise ToolError(
        "PowerPoint to PDF MVP: LibreOffice or cloud converter required",
        code="MVP_LIMITED",
    )


def run_excel_to_pdf(_ctx: ToolContext) -> NoReturn:
    raise ToolError(
        "Excel to PDF MVP: LibreOffice or cloud converter required",
        code="MVP_LIMITED",
    )
