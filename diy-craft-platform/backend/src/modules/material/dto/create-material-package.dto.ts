import { IsString, IsNotEmpty, IsUUID, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateSkuDto } from './create-sku.dto';

export class CreateMaterialItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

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

export class CreateMaterialPackageDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  courseId?: string;

  @IsString()
  @IsOptional()
  coverImage?: string;

  @IsNumber()
  @IsOptional()
  originalPrice?: number;

  @IsNumber()
  @IsOptional()
  salePrice?: number;

  @IsNumber()
  @IsOptional()
  stock?: number;

  @IsBoolean()
  @IsOptional()
  isSoldSeparately?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMaterialItemDto)
  @IsOptional()
  items?: CreateMaterialItemDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSkuDto)
  @IsOptional()
  skus?: CreateSkuDto[];
}
