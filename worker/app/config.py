from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    worker_secret: str = "dev-shared-secret-change-me"
    temp_root: str = "/tmp/pdfhub_jobs"
    max_upload_bytes: int = 200 * 1024 * 1024
    max_files_per_job: int = 20
    job_ttl_seconds: int = 3600
    cleanup_interval_seconds: int = 300
    allowed_pdf_mime: tuple[str, ...] = ("application/pdf", "application/octet-stream")
    allowed_image_mime: tuple[str, ...] = (
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/octet-stream",
    )
    openai_api_key: str | None = None
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-2.0-flash"
    log_level: str = "INFO"


@lru_cache
def get_settings() -> Settings:
    return Settings()
