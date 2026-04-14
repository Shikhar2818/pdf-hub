# PDF Hub

Production-grade MVP foundation for a PDF tools SaaS: Next.js App Router, Tailwind v4, Prisma on PostgreSQL, Auth.js (credentials), plan-based usage limits, dashboard history, billing-ready APIs, and local/S3 storage abstraction.

## Stack

- **Framework:** Next.js 16 (App Router) + TypeScript + React 19  
- **UI:** Tailwind CSS v4, Radix primitives, custom design tokens  
- **Data:** Prisma ORM 7 + PostgreSQL (`pg` via `@prisma/adapter-pg`)  
- **Auth:** Auth.js / `next-auth` v5 (JWT sessions + email/password)  
- **Client data:** TanStack React Query  
- **Storage:** Strategy-based storage (local dev + S3-compatible)  
- **Processing:** Python **FastAPI** worker (`worker/`) — pypdf, PyMuPDF, optional Tesseract/OCR, Gemini/OpenAI-compatible AI  
- **Infra:** `docker-compose.yml` for Postgres + MinIO + optional `pdf-worker` profile, optional app `Dockerfile`

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

   `postinstall` runs `prisma generate` (client output: `src/generated/prisma`, gitignored).

2. **Environment**

   ```bash
   cp .env.example .env
   ```

   Set at minimum:

   - `DATABASE_URL` — PostgreSQL connection string  
   - `AUTH_SECRET` — long random string (`openssl rand -base64 32`)  
   - `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000`  
   - `AUTH_URL` — same origin as the app (used by Auth.js)

3. **Database**

   ```bash
   docker compose up -d postgres
   npm run db:push
   ```

   Or run your own Postgres and point `DATABASE_URL` at it.

4. **PDF worker (required for real tool processing)**

   In a second terminal:

   ```bash
   cd worker
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   copy .env.example .env
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8090
   ```

   In the **root** `.env`, set `PDF_WORKER_URL=http://127.0.0.1:8090` and `PDF_WORKER_SECRET` to the **same** value as `WORKER_SECRET` in `worker/.env`.

   Details: [`worker/README.md`](worker/README.md) · HTTP docs: [`docs/API.md`](docs/API.md).

5. **Dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

6. **Create an account and run tools**

  - Visit `/signup`, register, then `/login`.
  - Run tools while signed in to persist per-user jobs/files history.
  - Dashboard routes under `/dashboard` show usage counters, recent jobs/files, billing placeholder, and account settings.

## Scripts

| Script            | Description                |
| ----------------- | -------------------------- |
| `npm run dev`     | Next.js dev server         |
| `npm run build`   | Production build           |
| `npm run start`   | Start production server    |
| `npm run lint`    | ESLint                     |
| `npm run db:push` | Push Prisma schema to DB   |
| `npm run db:migrate` | Create/apply migrations |
| `npm run db:studio`  | Prisma Studio GUI      |

## Project structure (high level)

- `src/app` — routes (marketing, dashboard, dynamic `[toolSlug]` tools, API)  
- `src/components` — shared UI (`ui/*`), marketing chrome, dashboard shell, upload kit  
- `src/features` — feature-oriented UI (home sections, tool workspace)  
- `src/config` — site copy, tool catalog, dashboard nav  
- `src/lib` — Prisma singleton, `cn()` helper  
- `src/services/storage` — S3-compatible storage abstraction  
- `src/server/jobs` — worker queue types + noop adapter (swap for BullMQ/SQS)  
- `src/hooks` — reusable client hooks (e.g. upload state machine)  
- `src/types` — shared type exports  
- `prisma/schema.prisma` — users, auth tables, files, jobs, billing hooks  

## API surface

- `POST /api/auth/register` — email/password signup (bcrypt)  
- `GET|POST /api/auth/[...nextauth]` — Auth.js handlers  
- `GET /api/v1/health` — load balancer / uptime probe  
- `POST /api/pdf/jobs`, `GET /api/pdf/jobs/:id`, `GET /api/pdf/jobs/:id/download` — browser-facing PDF pipeline (proxies the Python worker)

Add versioned routes under `src/app/api/v1/...` as you wire workers and storage.

## Storage

Set `STORAGE_DRIVER=local` for local filesystem storage during development, or `STORAGE_DRIVER=s3` with `S3_*` variables for production-compatible object storage.

For local MinIO (`docker compose up -d minio`), point `S3_ENDPOINT` at `http://localhost:9000`, set `S3_FORCE_PATH_STYLE=true`, and create a bucket matching `S3_BUCKET`.

`getStorageService()` is the single entry point for uploads/downloads (see `src/services/storage`).

## SaaS features in this phase

- **Accounts:** signup/login/logout with protected dashboard routes.
- **Plans:** `FREE` vs `PREMIUM` with monthly quotas and plan-based upload limits.
- **Usage:** counters for jobs, AI runs, OCR runs, and bytes.
- **History:** persisted `ToolRun` + `FileAsset` metadata per user.
- **Billing-ready:** `/api/billing/checkout`, `/api/billing/portal`, `/api/billing/webhook` placeholders with Stripe-ready service interfaces.
- **Retention:** file assets include retention timestamps and cleanup hooks.

## Demo data

Run:

```bash
npm run db:seed
```

Seeded demo users:

- `free-demo@pdfhub.local` / `Passw0rd!123`
- `pro-demo@pdfhub.local` / `Passw0rd!123`

## Docker image

The included `Dockerfile` builds the Next.js app and runs `next start`. Pass build args `DATABASE_URL` and `AUTH_SECRET` so `prisma generate` and the Next build can run, and provide the same env vars at runtime along with a reachable database.

## Notes

- Middleware protects `/dashboard/*` using `next-auth/jwt` (`getToken`) so Edge never bundles native `pg`.  
- Tool routes use one dynamic segment (`/[toolSlug]`) backed by `src/config/tools.ts` for thirty-two polished shells.  
- Premium flags on tools drive upgrade callouts; Stripe fields exist on `User` for future billing.  

## License

Private / unlicensed by default — set a license before distributing.
