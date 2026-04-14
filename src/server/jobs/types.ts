/**
 * Worker-ready job envelope. Queue implementation (BullMQ, SQS, etc.) plugs in here.
 */
export type WorkerJobType = "pdf-tool";

export interface PdfToolJobPayload {
  jobId: string;
  toolSlug: string;
  userId: string | null;
  inputKeys: string[];
  outputPrefix: string;
  metadata?: Record<string, unknown>;
}

export interface EnqueueResult {
  jobId: string;
}

export interface JobQueue {
  enqueuePdfTool(payload: PdfToolJobPayload): Promise<EnqueueResult>;
}
