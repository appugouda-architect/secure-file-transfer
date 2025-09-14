import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  BadRequestException,
} from '@nestjs/common';
import { S3Service } from './s3.service';
import { UploadsService } from './uploads.service';
import { CreateUploadDto } from './dto/create-upload-dto';
import { CompleteUploadDto } from './dto/complete-upload-dto';

@Controller('files')
export class FilesController {
  constructor(
    private readonly s3: S3Service,
    private readonly uploads: UploadsService,
  ) {}

  @Post()
  async createUpload(@Body() body: CreateUploadDto) {
    // generate unique key on server (prevents user choosing arbitrary key)
    const userId = body.userId ?? 'anonymous';
    const key = `uploads/${userId}/${Date.now()}_${body.filename}`;
    const { s3UploadId } = await this.s3.createMultipart(key, body.contentType);
    const record = await this.uploads.create({
      key,
      s3UploadId,
      userId,
      size: body.size,
    });
    // do NOT return s3UploadId to client in production if you want to hide implementation details.
    return { uploadId: record.uploadId, key };
  }

  @Get(':uploadId/parts/:partNumber/presign')
  async presign(
    @Param('uploadId') uploadId: string,
    @Param('partNumber') partNumber: string,
  ) {
    const rec = await this.uploads.get(uploadId);
    if (!rec) throw new BadRequestException('invalid uploadId');
    const url = await this.s3.presignUploadPart(
      rec.key,
      rec.s3UploadId,
      Number(partNumber),
    );
    return { url };
  }

  @Post(':uploadId/complete')
  async complete(
    @Param('uploadId') uploadId: string,
    @Body() body: CompleteUploadDto,
  ) {
    if (!Array.isArray(body.parts) || body.parts.length === 0)
      throw new BadRequestException('parts required');
    const rec = await this.uploads.get(uploadId);
    if (!rec) throw new BadRequestException('invalid uploadId');
    const res = await this.s3.completeMultipart(
      rec.key,
      rec.s3UploadId,
      body.parts,
    );
    // update metadata
    await this.uploads.markCompleted(uploadId, res.Location ?? `${rec.key}`);
    return {
      result: 'completed',
      location: res.Location ?? `${rec.key}`,
      etag: res.ETag,
    };
  }

  @Post(':uploadId/abort')
  async abort(@Param('uploadId') uploadId: string) {
    const rec = await this.uploads.get(uploadId);
    if (!rec) throw new BadRequestException('invalid uploadId');
    await this.s3.abortMultipart(rec.key, rec.s3UploadId);
    await this.uploads.markAborted(uploadId);
    return { result: 'aborted' };
  }
}
