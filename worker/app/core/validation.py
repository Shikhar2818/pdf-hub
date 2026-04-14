import re
from pathlib import Path

from app.config import Settings
from app.core.errors import ValidationError


def sanitize_filename(name: str, max_len: int = 180) -> str:
    base = Path(name).name
    base = re.sub(r"[^a-zA-Z0-9._-]+", "_", base)
    if not base or base.strip("._") == "":
        base = "upload.bin"
    return base[:max_len]


def assert_pdf_magic(path: Path) -> None:
    try:
        with path.open("rb") as f:
            head = f.read(5)
    except OSError as e:
        raise ValidationError("Cannot read uploaded file") from e
    if not head.startswith(b"%PDF-"):
        raise ValidationError("File is not a valid PDF (missing %PDF- header)")


def assert_image_magic(path: Path) -> None:
    try:
        with path.open("rb") as f:
            head = f.read(12)
    except OSError as e:
        raise ValidationError("Cannot read uploaded file") from e
    if head.startswith(b"\xff\xd8\xff"):
        return
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return
    if head.startswith(b"RIFF") and b"WEBP" in head[:12]:
        return
    raise ValidationError("Image must be JPEG, PNG, or WebP")


def validate_upload_size(size: int, settings: Settings) -> None:
    if size <= 0:
        raise ValidationError("Empty file")
    if size > settings.max_upload_bytes:
        raise ValidationError(
            f"File exceeds limit of {settings.max_upload_bytes // (1024 * 1024)} MB",
        )
