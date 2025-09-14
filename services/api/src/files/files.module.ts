import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';

import { S3Service } from './s3.service';
import { UploadsService } from './uploads.service';
import { FilesService } from './files.service';

@Module({
  controllers: [FilesController],
  providers: [S3Service, FilesService, UploadsService],
  exports: [S3Service, FilesService, UploadsService],
})
export class FilesModule {}
