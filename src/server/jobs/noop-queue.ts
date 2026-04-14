import type { EnqueueResult, JobQueue, PdfToolJobPayload } from "./types";

/** Placeholder until Redis / SQS worker is wired. */
export const noopJobQueue: JobQueue = {
  async enqueuePdfTool(payload: PdfToolJobPayload): Promise<EnqueueResult> {
    void payload;
    return { jobId: "local-noop" };
  },
};
