import { IsString, IsNotEmpty, IsUUID, IsOptional, IsArray, IsBoolean } from 'class-validator';

export class CreateArtworkDto {
  @IsUUID()
  @IsNotEmpty()
  courseId: string;

  @IsUUID()
  @IsNotEmpty()
  courseScheduleId: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  images?: string[];

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;
}
