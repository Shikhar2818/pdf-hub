export interface PutObjectParams {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType: string;
  metadata?: Record<string, string>;
}

export interface PresignedUploadParams {
  key: string;
  contentType: string;
  expiresInSeconds?: number;
}

export interface StorageService {
  putObject(params: PutObjectParams): Promise<{ key: string; bucket: string }>;
  getSignedDownloadUrl(key: string, expiresInSeconds?: number): Promise<string>;
  deleteObject(key: string): Promise<void>;
  getPresignedUploadUrl?(
    params: PresignedUploadParams,
  ): Promise<{ url: string; key: string }>;
}
