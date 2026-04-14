import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PutObjectParams, StorageService } from "./types";

const DEFAULT_ROOT = path.join(process.cwd(), ".local-storage");

function rootDir() {
  return process.env.LOCAL_STORAGE_ROOT || DEFAULT_ROOT;
}

function toAbsoluteKey(key: string) {
  return path.join(rootDir(), key.replace(/^\/+/, ""));
}

export function createLocalStorageService(): StorageService {
  const bucket = "local-dev";
  return {
    async putObject(params: PutObjectParams) {
      const objectKey = params.key || randomUUID();
      const abs = toAbsoluteKey(objectKey);
      await mkdir(path.dirname(abs), { recursive: true });
      const body =
        typeof params.body === "string" ? Buffer.from(params.body) : Buffer.from(params.body);
      await writeFile(abs, body);
      return { key: objectKey, bucket };
    },
    async getSignedDownloadUrl(key: string) {
      return `/api/storage/local?key=${encodeURIComponent(key)}`;
    },
    async deleteObject(key: string) {
      const abs = toAbsoluteKey(key);
      await unlink(abs).catch(() => undefined);
    },
    async getPresignedUploadUrl(params) {
      return {
        key: params.key,
        url: `/api/storage/local/upload?key=${encodeURIComponent(params.key)}`,
      };
    },
  };
}

export async function readLocalStorageObject(key: string) {
  const abs = toAbsoluteKey(key);
  return readFile(abs);
}
