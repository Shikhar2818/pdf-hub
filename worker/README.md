# PDF Hub Worker (FastAPI)

Internal document processing service. **Not** exposed to browsers directly—Next.js proxies with `PDF_WORKER_SECRET`.

## Capabilities

### Fully wired (end-to-end)

- Merge, split, remove pages, extract pages, organize (reorder)
- Compress (pypdf stream packaging — deeper recompression needs Ghostscript)
- Rotate, watermark, page numbers
- Protect / unlock (password flows)
- PDF → JPG (zip), JPG → PDF
- OCR (prefers `ocrmypdf` + Tesseract; falls back to `pytesseract` per page)
- Crop, redact (burn-in)
- AI summarizer + translate (OpenAI-compatible HTTP API; needs `OPENAI_API_KEY`)

### MVP / honest limitations

- **Repair**: rewrite via pypdf `strict=False` — fixes only mild structural issues
- **PDF → Word**: exports **plain text** `.txt` (not DOCX)
- **Compare / Sign / Edit / HTML→PDF / PDF/A / Office→PDF**: explicit `ToolError` with guidance
- **Scan to PDF**: same path as JPG→PDF (camera uploads as images)

## Run locally

```bash
cd worker
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

Install **Tesseract** for OCR:

- Windows: [UB Mannheim build](https://github.com/UB-Mannheim/tesseract/wiki) and ensure `tesseract` is on `PATH`
- Optional: `pip install ocrmypdf` **and** install the `ocrmypdf` CLI via pipx/OS package manager for best results

```bash
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8090
```

## Configuration

| Variable | Description |
| --- | --- |
| `WORKER_SECRET` | Bearer token expected as `Authorization: Bearer …` |
| `TEMP_ROOT` | Job workspaces (auto-deleted after TTL) |
| `MAX_UPLOAD_BYTES` | Hard upload cap (default 200MB) |
| `JOB_TTL_SECONDS` | Auto cleanup of idle jobs |
| `OPENAI_API_KEY` | Required for AI tools |
| `OPENAI_BASE_URL` | Compatible with OpenAI, Azure OpenAI path-style, Groq, etc. |
| `OPENAI_MODEL` | Default chat model |

## Tests

```bash
pytest -q
```

Requires dev deps: `pip install pytest`

## Docker

See root `docker-compose.yml` for the `pdf-worker` service profile.
