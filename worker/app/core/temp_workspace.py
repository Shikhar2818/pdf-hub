import shutil
import uuid
from pathlib import Path

from app.config import Settings, get_settings
from app.core.logging_conf import get_logger

log = get_logger(__name__)


class JobWorkspace:
    """Per-job isolated directory: inputs/ and work/."""

    def __init__(self, root: Path, job_id: str, settings: Settings | None = None):
        self.settings = settings or get_settings()
        self.job_id = job_id
        self.root = root / job_id
        self.inputs = self.root / "inputs"
        self.work = self.root / "work"

    def create(self) -> None:
        self.inputs.mkdir(parents=True, exist_ok=True)
        self.work.mkdir(parents=True, exist_ok=True)

    def destroy(self) -> None:
        if self.root.exists():
            shutil.rmtree(self.root, ignore_errors=True)
            log.info("Removed job workspace %s", self.job_id)


def new_job_id() -> str:
    return uuid.uuid4().hex
