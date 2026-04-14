/**
 * Server-only client for the PDF worker (FastAPI). Do not import from client components.
 */

function baseUrl(): string {
  const url = process.env.PDF_WORKER_URL;
  if (!url) {
    throw new Error("PDF_WORKER_URL is not configured");
  }
  return url.replace(/\/$/, "");
}

function secret(): string {
  const s = process.env.PDF_WORKER_SECRET;
  if (!s) {
    throw new Error("PDF_WORKER_SECRET is not configured");
  }
  return s;
}

function authHeader(): HeadersInit {
  return { Authorization: `Bearer ${secret()}` };
}

export type WorkerJobStatus = {
  job_id: string;
  tool_slug: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  message?: string | null;
  error?: string | null;
  download_filename?: string | null;
  download_mime?: string | null;
  download_token?: string | null;
  created_at: string;
  updated_at: string;
  meta?: Record<string, unknown>;
};

export async function workerCreateJob(
  toolSlug: string,
  files: File[],
  options: Record<string, unknown> = {},
): Promise<{ job_id: string }> {
  const form = new FormData();
  form.set("tool_slug", toolSlug);
  form.set("options", JSON.stringify(options));
  for (const f of files) {
    form.append("files", f, f.name);
  }
  const res = await fetch(`${baseUrl()}/v1/jobs`, {
    method: "POST",
    headers: authHeader(),
    body: form,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Worker error ${res.status}`);
  }
  return res.json() as Promise<{ job_id: string }>;
}

export async function workerGetJob(jobId: string): Promise<WorkerJobStatus> {
  const res = await fetch(`${baseUrl()}/v1/jobs/${jobId}`, {
    headers: authHeader(),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Job status failed: ${res.status}`);
  }
  return res.json() as Promise<WorkerJobStatus>;
}

export async function workerDeleteJob(jobId: string): Promise<void> {
  const res = await fetch(`${baseUrl()}/v1/jobs/${jobId}`, {
    method: "DELETE",
    headers: authHeader(),
  });
  if (!res.ok) {
    throw new Error(`Delete job failed: ${res.status}`);
  }
}
