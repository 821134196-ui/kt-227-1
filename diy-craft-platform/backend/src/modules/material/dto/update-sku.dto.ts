import { IsString, IsUUID, IsOptional, IsNumber, IsBoolean, IsObject, IsEnum } from 'class-validator';
import { MaterialSKUStatus } from '../entities/MaterialSKU';

export class UpdateSkuDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  skuCode?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsObject()
  @IsOptional()
  attributes?: Record<string, unknown>;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsUUID()
  @IsOptional()
  materialItemId?: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsNumber()
  @IsOptional()
  stock?: number;

  @IsEnum(MaterialSKUStatus)
  @IsOptional()
  status?: string;
}
