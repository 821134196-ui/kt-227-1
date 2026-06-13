import { IsString, IsNotEmpty, IsNumber, IsEnum, IsUUID, IsOptional, IsArray } from 'class-validator';
import { CourseDifficulty } from '../entities/Course';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsNotEmpty()
  duration: number;

  @IsEnum(CourseDifficulty)
  @IsNotEmpty()
  difficulty: string;

  @IsNumber()
  @IsNotEmpty()
  price: number;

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

  @IsUUID()
  @IsOptional()
  instructorId?: string;
}
