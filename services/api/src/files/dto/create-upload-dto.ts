import { IsOptional, IsString, IsInt, Min } from 'class-validator';

export class CreateUploadDto {
  @IsString()
  filename!: string;

  @IsOptional()
  @IsString()
  contentType?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  size?: number;

  @IsOptional()
  @IsString()
  userId?: string;
}
