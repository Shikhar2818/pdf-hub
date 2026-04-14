# PDF Hub — Processing API

## Overview

| Layer | Responsibility |
| --- | --- |
| Browser | Uploads to Next.js `/api/pdf/*` only |
| Next.js | Validates size/count, forwards to worker with shared secret, proxies downloads (no raw worker URLs) |
| FastAPI worker | MIME/extension checks, temp workspaces, tool execution, tokenized downloads |

## Next.js (public to browser)

### `POST /api/pdf/jobs`

Multipart form fields:

- `tool_slug` (string) — e.g. `merge-pdf`
- `form` (JSON string) — tool-specific UI state; merged with `buildToolOptions` server-side
- `files` (one or more) — PDFs or images per tool policy

Auth: requires logged-in user session.

Response: `{ "job_id": "<id>", "plan_tier": "FREE|PREMIUM", "upgrade_message"?: "..." }`

Errors: `400` validation, `401` unauthenticated, `403` quota/plan blocked, `502` worker error, `503` worker not configured.

### `GET /api/pdf/jobs/{jobId}`

Proxies worker status JSON:

- `status`: `pending` | `processing` | `completed` | `failed`
- `progress`: 0–100
- `download_token`, `download_filename`, `download_mime` when completed

Auth: only job owner can fetch status.

### `GET /api/pdf/jobs/{jobId}/download?token=...`

Streams the output file through Next.js (attachment disposition).

Auth: only job owner can download.

### `DELETE /api/pdf/jobs/{jobId}`

Deletes job workspace on the worker.

## FastAPI worker (internal)

Base URL: `PDF_WORKER_URL` (e.g. `http://127.0.0.1:8090`)

All routes require:

```
Authorization: Bearer <PDF_WORKER_SECRET>
```

### `POST /v1/jobs`

Form fields:

- `tool_slug`
- `options` (JSON string) — worker-native options (Next merges UI + defaults here)
- `files` (repeatable)

### `GET /v1/jobs/{job_id}`

Job status payload (see schemas in `worker/app/models/schemas.py`).

### `GET /v1/jobs/{job_id}/download?token=...`

Requires completed job + matching `download_token`.

### `DELETE /v1/jobs/{job_id}`

### `GET /v1/jobs`

Lists recent jobs (internal ops; protect behind network policy).

### `POST /v1/jobs/{job_id}/rerun`

Returns `501` in MVP (client must re-upload).

OpenAPI: run the worker and open `/docs` (disable in production or protect).

## Rate limiting

Hook stub: `rateLimitHook` in `src/app/api/pdf/jobs/route.ts` — wire Redis/Upstash.

## SaaS usage + billing APIs

### `GET|PUT /api/account/profile`

- `GET` returns persisted profile (`name`, `displayName`, `timezone`)
- `PUT` updates profile/settings for current user

### `POST /api/account/password`

Changes password for credentials-based accounts.

### `DELETE /api/account/files/{fileId}`

Soft-deletes a user-owned file asset.

### `POST /api/billing/checkout`

Creates a placeholder checkout session URL (Stripe-ready abstraction).

### `POST /api/billing/portal`

Creates a placeholder customer portal URL.

### `POST /api/billing/webhook`

Webhook endpoint contract for billing provider events.

## Security notes

- No public bucket URLs; downloads are tokenized per job.
- Temp dirs are removed on TTL sweep and explicit delete.
- Filenames sanitized server-side (`sanitize_filename`).
- Passwords for protect/unlock travel only inside HTTPS + multipart to trusted services.
