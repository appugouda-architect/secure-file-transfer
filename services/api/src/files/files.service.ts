import { Injectable } from '@nestjs/common';
import {
  S3Client,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class FilesService {
  private s3: S3Client;

  constructor() {
    this.s3 = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
  }

  async createMultipartUpload(body: any) {
    const bucket = process.env.UPLOAD_BUCKET;
    const key = `uploads/${body.userId}/${Date.now()}_${body.filename}`;

    const command = new CreateMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      ContentType: body.contentType,
    });

    const response = await this.s3.send(command);

    return {
      uploadId: response.UploadId,
      key,
    };
  }

  async getPresignedUrls(uploadId: string, key: string, parts: number) {
    const bucket = process.env.UPLOAD_BUCKET;

    const presignedUrls: { partNumber: number; url: string }[] = [];

    for (let partNumber = 1; partNumber <= parts; partNumber++) {
      const command = new UploadPartCommand({
        Bucket: bucket,
        Key: key,
        UploadId: uploadId,
        PartNumber: partNumber,
      });

      const url = await getSignedUrl(this.s3, command, { expiresIn: 3600 });
      presignedUrls.push({ partNumber, url });
    }

    return presignedUrls;
  }

  async completeMultipartUpload(
    uploadId: string,
    key: string,
    parts: { ETag: string; PartNumber: number }[],
  ) {
    const bucket = process.env.UPLOAD_BUCKET;

    const command = new CompleteMultipartUploadCommand({
      Bucket: bucket,
      Key: key,
      UploadId: uploadId,
      MultipartUpload: { Parts: parts },
    });

    const response = await this.s3.send(command);
    return {
      message: 'Upload completed successfully',
      location: response.Location,
      bucket: response.Bucket,
      key: response.Key,
      etag: response.ETag,
    };
  }
}
