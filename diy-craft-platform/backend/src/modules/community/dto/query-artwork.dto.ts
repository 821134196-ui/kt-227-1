import { IsString, IsNumber, IsUUID, IsOptional, Min, IsBoolean, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ArtworkStatus } from '../entities/Artwork';

export class QueryArtworkDto {
  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsUUID()
  @IsOptional()
  courseId?: string;

  @IsUUID()
  @IsOptional()
  courseScheduleId?: string;

  @IsEnum(ArtworkStatus)
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isPublic?: boolean;

  @IsString()
  @IsOptional()
  keyword?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  page: number = 1;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  pageSize: number = 10;

  @IsString()
  @IsOptional()
  sortBy: string = 'createdAt';

  @IsString()
  @IsOptional()
  sortOrder: string = 'DESC';
}
