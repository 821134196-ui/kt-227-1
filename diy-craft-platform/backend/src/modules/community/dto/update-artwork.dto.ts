import { IsString, IsUUID, IsOptional, IsArray, IsBoolean, IsEnum } from 'class-validator';
import { ArtworkStatus } from '../entities/Artwork';

export class UpdateArtworkDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  images?: string[];

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsEnum(ArtworkStatus)
  @IsOptional()
  status?: string;
}
