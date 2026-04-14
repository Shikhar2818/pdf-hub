import { createLocalStorageService } from "./local-storage.service";
import { createS3StorageService } from "./s3-storage.service";
import type { StorageService } from "./types";

let cached: StorageService | null = null;

export function getStorageService(): StorageService {
  if (!cached) {
    const driver = (process.env.STORAGE_DRIVER || "local").toLowerCase();
    cached = driver === "s3" ? createS3StorageService() : createLocalStorageService();
  }
  return cached;
}

export type { StorageService, PutObjectParams, PresignedUploadParams } from "./types";
