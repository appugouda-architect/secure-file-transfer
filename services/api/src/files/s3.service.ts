import { Injectable, Logger } from '@nestjs/common';
import {
  S3Client,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service {
  private s3: S3Client;
  private bucket = process.env.UPLOAD_BUCKET! || 'aagam-sft-uploads';
  private logger = new Logger(S3Service.name);

  constructor() {
    this.s3 = new S3Client({ region: process.env.AWS_REGION });
  }

  async createMultipart(key: string, contentType?: string) {
    const cmd = new CreateMultipartUploadCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
      ServerSideEncryption:
        process.env.SSE === 'aws:kms' ? 'aws:kms' : undefined,
      // SSEKMSKeyId: process.env.KMS_KEY_ID
    });
    const res = await this.s3.send(cmd);
    this.logger.log(`Created multipart upload: ${res.UploadId} for key ${key}`);
    return { s3UploadId: res.UploadId!, key, bucket: this.bucket };
  }

  async presignUploadPart(
    key: string,
    s3UploadId: string,
    partNumber: number,
    expiresIn = 3600,
  ) {
    const cmd = new UploadPartCommand({
      Bucket: this.bucket,
      Key: key,
      UploadId: s3UploadId,
      PartNumber: partNumber,
    });
    const url = await getSignedUrl(this.s3, cmd, { expiresIn });
    return url;
  }

  async completeMultipart(
    key: string,
    s3UploadId: string,
    parts: { ETag: string; PartNumber: number }[],
  ) {
    const sortedParts = parts.sort((a, b) => a.PartNumber - b.PartNumber);
    const cmd = new CompleteMultipartUploadCommand({
      Bucket: this.bucket,
      Key: key,
      UploadId: s3UploadId,
      MultipartUpload: { Parts: sortedParts },
    });
    const res = await this.s3.send(cmd);
    return res;
  }

  async abortMultipart(key: string, s3UploadId: string) {
    const cmd = new AbortMultipartUploadCommand({
      Bucket: this.bucket,
      Key: key,
      UploadId: s3UploadId,
    });
    return this.s3.send(cmd);
  }
}
