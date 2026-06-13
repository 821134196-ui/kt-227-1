import { IsString, IsUUID, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { MaterialPackageStatus } from '../entities/MaterialPackage';
import { UpdateSkuDto } from './update-sku.dto';

export class UpdateMaterialItemDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsString()
  @IsOptional()
  specification?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}

export class UpdateMaterialPackageDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  courseId?: string;

  @IsString()
  @IsOptional()
  coverImage?: string;

  @IsArray()
  @IsOptional()
  images?: string[];

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsNumber()
  @IsOptional()
  originalPrice?: number;

  @IsNumber()
  @IsOptional()
  salePrice?: number;

  @IsBoolean()
  @IsOptional()
  isSoldSeparately?: boolean;

  @IsNumber()
  @IsOptional()
  stockWarning?: number;

  @IsEnum(MaterialPackageStatus)
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateMaterialItemDto)
  @IsOptional()
  items?: UpdateMaterialItemDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateSkuDto)
  @IsOptional()
  skus?: UpdateSkuDto[];
}
