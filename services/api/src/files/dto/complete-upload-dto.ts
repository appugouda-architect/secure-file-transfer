import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PartDto {
  ETag!: string;
  PartNumber!: number;
}

export class CompleteUploadDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PartDto)
  parts!: PartDto[];
}
