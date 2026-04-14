from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class JobStatus(str, Enum):
    pending = "pending"
    processing = "processing"
    completed = "completed"
    failed = "failed"


class JobCreateResponse(BaseModel):
    job_id: str


class JobStatusResponse(BaseModel):
    job_id: str
    tool_slug: str
    status: JobStatus
    progress: float = 0
    message: str | None = None
    error: str | None = None
    download_filename: str | None = None
    download_mime: str | None = None
    download_token: str | None = None
    created_at: datetime
    updated_at: datetime
    meta: dict[str, Any] = Field(default_factory=dict)


class JobListItem(BaseModel):
    job_id: str
    tool_slug: str
    status: JobStatus
    created_at: datetime
    updated_at: datetime


class JobListResponse(BaseModel):
    jobs: list[JobListItem]
