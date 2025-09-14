import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { FilesService } from './files.service';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  // Existing POST
  @Post()
  async createMultipartUpload(@Body() body: any) {
    return this.filesService.createMultipartUpload(body);
  }

  // New GET endpoint for presigned part URLs
  @Get(':uploadId/parts')
  async getPresignedUrls(
    @Param('uploadId') uploadId: string,
    @Query('key') key: string,
    @Query('parts') parts: number,
  ) {
    return this.filesService.getPresignedUrls(uploadId, key, Number(parts));
  }

  @Post(':uploadId/complete')
  async completeMultipartUpload(
    @Param('uploadId') uploadId: string,
    @Body()
    body: { key: string; parts: { ETag: string; PartNumber: number }[] },
  ) {
    return this.filesService.completeMultipartUpload(
      uploadId,
      body.key,
      body.parts,
    );
  }
}
