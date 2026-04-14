from dataclasses import dataclass
import logging
from pathlib import Path

from app.core.temp_workspace import JobWorkspace


@dataclass
class ToolContext:
    job_id: str
    tool_slug: str
    options: dict
    workspace: JobWorkspace
    input_paths: list[Path]
    log: logging.Logger

    @property
    def work_dir(self) -> Path:
        return self.workspace.work
