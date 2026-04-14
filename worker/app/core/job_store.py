from __future__ import annotations

import secrets
import threading
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.config import Settings, get_settings
from app.core.logging_conf import get_logger
from app.core.temp_workspace import JobWorkspace
from app.models.schemas import JobStatus

log = get_logger(__name__)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@dataclass
class JobRecord:
    job_id: str
    tool_slug: str
    status: JobStatus = JobStatus.pending
    progress: float = 0.0
    message: str | None = None
    error: str | None = None
    workspace: JobWorkspace | None = None
    input_paths: list[Path] = field(default_factory=list)
    output_path: Path | None = None
    download_filename: str | None = None
    download_mime: str | None = None
    download_token: str | None = None
    meta: dict[str, Any] = field(default_factory=dict)
    created_at: datetime = field(default_factory=_utcnow)
    updated_at: datetime = field(default_factory=_utcnow)

    def touch(self) -> None:
        self.updated_at = _utcnow()


class JobStore:
    """Thread-safe in-memory job store (swap for Redis + RQ/Celery)."""

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or get_settings()
        self._lock = threading.RLock()
        self._jobs: dict[str, JobRecord] = {}

    def create(
        self,
        job_id: str,
        tool_slug: str,
        workspace: JobWorkspace,
        input_paths: list[Path],
        options: dict | None = None,
    ) -> JobRecord:
        with self._lock:
            rec = JobRecord(
                job_id=job_id,
                tool_slug=tool_slug,
                workspace=workspace,
                input_paths=input_paths,
                meta={"options": options or {}},
            )
            self._jobs[job_id] = rec
            return rec

    def get(self, job_id: str) -> JobRecord | None:
        with self._lock:
            return self._jobs.get(job_id)

    def update(
        self,
        job_id: str,
        *,
        status: JobStatus | None = None,
        progress: float | None = None,
        message: str | None = None,
        error: str | None = None,
        output_path: Path | None = None,
        download_filename: str | None = None,
        download_mime: str | None = None,
        meta: dict[str, Any] | None = None,
    ) -> None:
        with self._lock:
            rec = self._jobs.get(job_id)
            if not rec:
                return
            if status is not None:
                rec.status = status
            if progress is not None:
                rec.progress = progress
            if message is not None:
                rec.message = message
            if error is not None:
                rec.error = error
            if output_path is not None:
                rec.output_path = output_path
            if download_filename is not None:
                rec.download_filename = download_filename
            if download_mime is not None:
                rec.download_mime = download_mime
            if meta is not None:
                rec.meta.update(meta)
            if status == JobStatus.completed and rec.download_token is None:
                rec.download_token = secrets.token_urlsafe(32)
            rec.touch()

    def delete(self, job_id: str) -> bool:
        with self._lock:
            rec = self._jobs.pop(job_id, None)
        if rec and rec.workspace:
            rec.workspace.destroy()
        return rec is not None

    def list_recent(self, limit: int = 50) -> list[JobRecord]:
        with self._lock:
            items = sorted(self._jobs.values(), key=lambda j: j.created_at, reverse=True)
            return items[:limit]

    def sweep_expired(self) -> int:
        """Remove jobs older than TTL. Returns count removed."""
        cutoff = time.time() - self.settings.job_ttl_seconds
        to_delete: list[str] = []
        with self._lock:
            for jid, rec in self._jobs.items():
                if rec.updated_at.timestamp() < cutoff:
                    to_delete.append(jid)
        for jid in to_delete:
            self.delete(jid)
        if to_delete:
            log.info("Swept %s expired jobs", len(to_delete))
        return len(to_delete)


_store: JobStore | None = None


def get_job_store() -> JobStore:
    global _store
    if _store is None:
        _store = JobStore()
    return _store
