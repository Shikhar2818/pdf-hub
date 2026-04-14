"""Smoke tests for core pypdf tools (no FastAPI)."""

from pathlib import Path

from pypdf import PdfReader, PdfWriter

from app.core.temp_workspace import JobWorkspace
from app.services.context import ToolContext
from app.services import pdf_tools
from app.config import Settings


def _make_pdf(path: Path, pages: int = 2) -> None:
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=612, height=792)
    with path.open("wb") as f:
        writer.write(f)


def test_merge_and_split(tmp_path, monkeypatch):
    settings = Settings(temp_root=str(tmp_path), worker_secret="x")
    monkeypatch.setattr("app.config.get_settings", lambda: settings)

    job_id = "testjob"
    ws = JobWorkspace(tmp_path, job_id, settings)
    ws.create()
    a = ws.inputs / "a.pdf"
    b = ws.inputs / "b.pdf"
    _make_pdf(a, 1)
    _make_pdf(b, 2)

    log = __import__("logging").getLogger("test")
    ctx_merge = ToolContext(
        job_id=job_id,
        tool_slug="merge-pdf",
        options={},
        workspace=ws,
        input_paths=[a, b],
        log=log,
    )
    out, name, mime = pdf_tools.run_merge_pdf(ctx_merge)
    assert mime == "application/pdf"
    assert out.exists()
    reader = PdfReader(str(out))
    assert len(reader.pages) == 3

    ctx_split = ToolContext(
        job_id=job_id,
        tool_slug="split-pdf",
        options={"every_page": True},
        workspace=ws,
        input_paths=[out],
        log=log,
    )
    zpath, zname, zm = pdf_tools.run_split_pdf(ctx_split)
    assert zm == "application/zip"
    assert zpath.exists()
    assert zname.endswith(".zip")
