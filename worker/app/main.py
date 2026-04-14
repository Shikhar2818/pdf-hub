from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI

from app.api.v1.health import router as health_router
from app.api.v1.jobs import router as jobs_router
from app.config import get_settings
from app.core.job_store import get_job_store
from app.core.logging_conf import setup_logging


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    settings = get_settings()
    Path(settings.temp_root).mkdir(parents=True, exist_ok=True)

    stop = asyncio.Event()

    async def sweeper() -> None:
        while not stop.is_set():
            await asyncio.sleep(settings.cleanup_interval_seconds)
            get_job_store().sweep_expired()

    task = asyncio.create_task(sweeper())
    yield
    stop.set()
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(
    title="PDF Hub Worker",
    version="1.0.0",
    description="Document processing microservice for PDF Hub (internal use).",
    lifespan=lifespan,
)


@app.get("/")
def root():
    """Avoid 404 when opening the worker base URL in a browser."""
    return {
        "service": "pdf-hub-worker",
        "docs": "/docs",
        "health": "/health",
        "jobs_api": "/v1/jobs",
    }


app.include_router(health_router)
app.include_router(jobs_router)
