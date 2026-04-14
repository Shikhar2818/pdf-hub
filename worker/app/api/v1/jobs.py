from __future__ import annotations

import json
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.api.deps import verify_internal_secret
from app.config import get_settings
from app.core.errors import ToolError, ValidationError
from app.core.job_runner import execute_job_async
from app.core.job_store import get_job_store
from app.core.logging_conf import get_logger
from app.core.temp_workspace import JobWorkspace, new_job_id
from app.core.tool_policy import get_policy
from app.core.validation import (
    assert_image_magic,
    assert_pdf_magic,
    sanitize_filename,
    validate_upload_size,
)
from app.models.schemas import (
    JobCreateResponse,
    JobListItem,
    JobListResponse,
    JobStatus,
    JobStatusResponse,
)
from app.services.registry import get_handler

log = get_logger(__name__)

router = APIRouter(prefix="/v1/jobs", tags=["jobs"])


@router.post("", response_model=JobCreateResponse, dependencies=[Depends(verify_internal_secret)])
async def create_job(
    background_tasks: BackgroundTasks,
    tool_slug: Annotated[str, Form()],
    options: Annotated[str, Form()] = "{}",
    files: list[UploadFile] = File(),
):
    settings = get_settings()
    if get_handler(tool_slug) is None:
        raise HTTPException(400, f"Unknown tool_slug: {tool_slug}")

    try:
        opts = json.loads(options) if options else {}
        if not isinstance(opts, dict):
            raise ValueError("options must be a JSON object")
    except (json.JSONDecodeError, ValueError) as e:
        raise HTTPException(400, f"Invalid options JSON: {e}") from e

    policy = get_policy(tool_slug)
    if len(files) < policy.min_files or len(files) > policy.max_files:
        raise HTTPException(
            400,
            f"This tool requires between {policy.min_files} and {policy.max_files} file(s)",
        )

    job_id = new_job_id()
    root = Path(settings.temp_root)
    workspace = JobWorkspace(root, job_id, settings)
    workspace.create()

    saved: list[Path] = []
    try:
        for uf in files:
            raw_name = uf.filename or "upload"
            name = sanitize_filename(raw_name)
            dest = workspace.inputs / name
            data = await uf.read()
            validate_upload_size(len(data), settings)
            dest.write_bytes(data)
            if policy.expect == "pdf":
                assert_pdf_magic(dest)
            elif policy.expect == "image":
                assert_image_magic(dest)
            saved.append(dest)

        store = get_job_store()
        store.create(job_id, tool_slug, workspace, saved, options=opts)
        background_tasks.add_task(execute_job_async, job_id)
        return JobCreateResponse(job_id=job_id)
    except HTTPException:
        workspace.destroy()
        raise
    except (ValidationError, ToolError) as e:
        workspace.destroy()
        raise HTTPException(status_code=400, detail=e.message) from e
    except Exception as e:
        workspace.destroy()
        log.exception("Failed to stage job upload")
        raise HTTPException(status_code=500, detail="Failed to stage upload") from e


def _to_status(rec) -> JobStatusResponse:
    return JobStatusResponse(
        job_id=rec.job_id,
        tool_slug=rec.tool_slug,
        status=rec.status,
        progress=rec.progress,
        message=rec.message,
        error=rec.error,
        download_filename=rec.download_filename,
        download_mime=rec.download_mime,
        download_token=rec.download_token,
        created_at=rec.created_at,
        updated_at=rec.updated_at,
        meta=rec.meta,
    )


@router.get("/{job_id}", response_model=JobStatusResponse, dependencies=[Depends(verify_internal_secret)])
def job_status(job_id: str):
    rec = get_job_store().get(job_id)
    if not rec:
        raise HTTPException(404, "Job not found")
    return _to_status(rec)


@router.get(
    "/{job_id}/download",
    dependencies=[Depends(verify_internal_secret)],
)
def job_download(job_id: str, token: str):
    store = get_job_store()
    rec = store.get(job_id)
    if not rec or rec.status != JobStatus.completed:
        raise HTTPException(404, "Job not ready")
    if not rec.download_token or token != rec.download_token:
        raise HTTPException(403, "Invalid download token")
    if not rec.output_path or not rec.output_path.exists():
        raise HTTPException(404, "Output missing")
    return FileResponse(
        path=rec.output_path,
        filename=rec.download_filename or rec.output_path.name,
        media_type=rec.download_mime or "application/octet-stream",
    )


@router.delete("/{job_id}", dependencies=[Depends(verify_internal_secret)])
def job_delete(job_id: str):
    ok = get_job_store().delete(job_id)
    if not ok:
        raise HTTPException(404, "Job not found")
    return {"ok": True}


@router.get("", response_model=JobListResponse, dependencies=[Depends(verify_internal_secret)])
def job_list(limit: int = 50):
    items = get_job_store().list_recent(limit=limit)

    return JobListResponse(
        jobs=[
            JobListItem(
                job_id=j.job_id,
                tool_slug=j.tool_slug,
                status=j.status,
                created_at=j.created_at,
                updated_at=j.updated_at,
            )
            for j in items
        ],
    )


@router.post("/{job_id}/rerun", dependencies=[Depends(verify_internal_secret)])
def job_rerun(job_id: str):
    """MVP: client should re-upload; server does not retain inputs past TTL."""
    raise HTTPException(
        501,
        "Re-run requires a new upload in this MVP (inputs are not retained after cleanup)",
    )
