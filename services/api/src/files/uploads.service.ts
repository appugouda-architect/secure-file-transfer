import { Injectable } from '@nestjs/common';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { uuid } from 'uuidv4';

@Injectable()
export class UploadsService {
  private client: DynamoDBDocumentClient;
  private table = process.env.DDB_UPLOADS_TABLE!;
  constructor() {
    const ddb = new DynamoDBClient({ region: process.env.AWS_REGION });
    this.client = DynamoDBDocumentClient.from(ddb);
  }

  async create(payload: {
    key: string;
    s3UploadId: string;
    userId?: string;
    size?: number;
  }) {
    const uploadId = uuid();
    const item = {
      uploadId,
      key: payload.key,
      s3UploadId: payload.s3UploadId,
      userId: payload.userId || null,
      size: payload.size || null,
      status: 'uploading',
      createdAt: new Date().toISOString(),
    };
    await this.client.send(
      new PutCommand({ TableName: this.table, Item: item }),
    );
    return item;
  }

  async get(uploadId: string) {
    const res = await this.client.send(
      new GetCommand({ TableName: this.table, Key: { uploadId } }),
    );
    return res.Item as any;
  }

  async markCompleted(uploadId: string, location?: string) {
    await this.client.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { uploadId },
        UpdateExpression: 'SET #s = :s, location = :loc, completedAt = :t',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: {
          ':s': 'completed',
          ':loc': location || null,
          ':t': new Date().toISOString(),
        },
      }),
    );
  }

  async markAborted(uploadId: string) {
    await this.client.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { uploadId },
        UpdateExpression: 'SET #s = :s, abortedAt = :t',
        ExpressionAttributeNames: { '#s': 'status' },
        ExpressionAttributeValues: {
          ':s': 'aborted',
          ':t': new Date().toISOString(),
        },
      }),
    );
  }
}
