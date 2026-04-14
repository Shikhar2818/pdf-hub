from __future__ import annotations

import asyncio
import inspect
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from app.core.errors import ToolError, ValidationError
from app.core.job_store import get_job_store
from app.core.logging_conf import get_logger
from app.models.schemas import JobStatus
from app.services.context import ToolContext
from app.services.registry import get_handler

log = get_logger(__name__)
_executor = ThreadPoolExecutor(max_workers=4, thread_name_prefix="pdf_tool")


async def execute_job_async(job_id: str) -> None:
    store = get_job_store()
    rec = store.get(job_id)
    if not rec or not rec.workspace:
        log.error("Job %s missing record/workspace", job_id)
        return

    handler = get_handler(rec.tool_slug)
    if handler is None:
        store.update(job_id, status=JobStatus.failed, error=f"Unknown tool: {rec.tool_slug}")
        return

    ctx = ToolContext(
        job_id=job_id,
        tool_slug=rec.tool_slug,
        options=rec.meta.get("options") or {},
        workspace=rec.workspace,
        input_paths=rec.input_paths,
        log=log,
    )

    try:
        store.update(job_id, status=JobStatus.processing, progress=5, message="Starting")
        if inspect.iscoroutinefunction(handler):
            out_path, dl_name, mime = await handler(ctx)
        else:
            loop = asyncio.get_running_loop()
            out_path, dl_name, mime = await loop.run_in_executor(
                _executor,
                lambda: handler(ctx),
            )
        if not isinstance(out_path, Path) or not out_path.exists():
            raise ToolError("Processor did not produce an output file")
        store.update(
            job_id,
            status=JobStatus.completed,
            progress=100,
            message="Done",
            output_path=out_path,
            download_filename=dl_name,
            download_mime=mime,
        )
    except ToolError as e:
        log.warning("Job %s tool error: %s", job_id, e.message)
        store.update(job_id, status=JobStatus.failed, error=e.message)
    except ValidationError as e:
        store.update(job_id, status=JobStatus.failed, error=e.message)
    except Exception:
        log.exception("Job %s crashed", job_id)
        store.update(
            job_id,
            status=JobStatus.failed,
            error="Internal processing error",
        )
