import { IsString, IsNumber, IsEnum, IsUUID, IsOptional, IsArray } from 'class-validator';
import { CourseDifficulty, CourseStatus } from '../entities/Course';

export class UpdateCourseDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  duration?: number;

  @IsEnum(CourseDifficulty)
  @IsOptional()
  difficulty?: string;

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsArray()
  @IsOptional()
  coverImages?: string[];

  @IsArray()
  @IsOptional()
  toolsRequired?: string[];

  @IsArray()
  @IsOptional()
  materialsIncluded?: string[];

  @IsArray()
  @IsOptional()
  works?: string[];

  @IsEnum(CourseStatus)
  @IsOptional()
  status?: string;

  @IsUUID()
  @IsOptional()
  instructorId?: string;
}
