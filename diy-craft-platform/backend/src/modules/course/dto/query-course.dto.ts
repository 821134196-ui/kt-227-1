import { IsString, IsNumber, IsEnum, IsUUID, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { CourseDifficulty, CourseStatus } from '../entities/Course';

export class QueryCourseDto {
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsEnum(CourseDifficulty)
  @IsOptional()
  difficulty?: string;

  @IsEnum(CourseStatus)
  @IsOptional()
  status?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

  @IsString()
  @IsOptional()
  keyword?: string;

  @IsUUID()
  @IsOptional()
  instructorId?: string;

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
