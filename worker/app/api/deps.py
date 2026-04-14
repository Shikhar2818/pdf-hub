from fastapi import Header, HTTPException

from app.config import get_settings


def verify_internal_secret(authorization: str | None = Header(None)) -> None:
    settings = get_settings()
    token = (authorization or "").strip()
    expected = f"Bearer {settings.worker_secret}"
    if token != expected:
        raise HTTPException(status_code=401, detail="Unauthorized")
