import { IsString, IsNotEmpty, IsUUID, IsOptional, IsNumber, IsBoolean, IsObject } from 'class-validator';

export class CreateSkuDto {
  @IsString()
  @IsNotEmpty()
  skuCode: string;

  @IsString()
  @IsNotEmpty()
  name: string;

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
}
