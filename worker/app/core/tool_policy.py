from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ToolPolicy:
    min_files: int
    max_files: int
    expect: str  # "pdf" | "image" | "pdf_or_image"


def get_policy(tool_slug: str) -> ToolPolicy:
    multi_pdf = {
        "merge-pdf": ToolPolicy(2, 20, "pdf"),
        "jpg-to-pdf": ToolPolicy(1, 20, "image"),
        "scan-to-pdf": ToolPolicy(1, 20, "image"),
    }
    if tool_slug in multi_pdf:
        return multi_pdf[tool_slug]
    return ToolPolicy(1, 1, "pdf")
