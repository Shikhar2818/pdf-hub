function baseUrl(): string {
  const url = process.env.PDF_WORKER_URL;
  if (!url) throw new Error("PDF_WORKER_URL is not configured");
  return url.replace(/\/$/, "");
}

function secret(): string {
  const s = process.env.PDF_WORKER_SECRET;
  if (!s) throw new Error("PDF_WORKER_SECRET is not configured");
  return s;
}

function authHeader(): HeadersInit {
  return { Authorization: `Bearer ${secret()}` };
}

function parseFilename(disposition: string | null, fallback: string): string {
  if (!disposition) return fallback;
  const m = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(disposition);
  if (m?.[1]) {
    try {
      return decodeURIComponent(m[1].replace(/"/g, "").trim());
    } catch {
      return m[1].replace(/"/g, "").trim();
    }
  }
  return fallback;
}

export async function workerFetchDownload(
  jobId: string,
  token: string,
): Promise<{ response: Response; filename: string; contentType: string | null }> {
  const res = await fetch(
    `${baseUrl()}/v1/jobs/${jobId}/download?token=${encodeURIComponent(token)}`,
    { headers: authHeader(), cache: "no-store" },
  );
  const filename = parseFilename(
    res.headers.get("content-disposition"),
    "download.bin",
  );
  return {
    response: res,
    filename,
    contentType: res.headers.get("content-type"),
  };
}
