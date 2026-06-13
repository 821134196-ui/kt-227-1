import { IsString, IsNotEmpty, IsUUID, IsOptional, IsNumber, IsEnum, Min } from 'class-validator';
import { StockChangeType, StockTargetType } from '../entities/StockLog';

export class StockAdjustDto {
  @IsEnum(StockTargetType)
  @IsNotEmpty()
  targetType: string;

  @IsUUID()
  @IsOptional()
  materialPackageId?: string;

  @IsUUID()
  @IsOptional()
  materialSkuId?: string;

  @IsEnum(StockChangeType)
  @IsNotEmpty()
  changeType: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  changeQuantity: number;

  @IsString()
  @IsOptional()
  operator?: string;

  @IsString()
  @IsOptional()
  remark?: string;
}

export class StockCheckDto {
  @IsEnum(StockTargetType)
  @IsNotEmpty()
  targetType: string;

  @IsUUID()
  @IsOptional()
  materialPackageId?: string;

  @IsUUID()
  @IsOptional()
  materialSkuId?: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  quantity: number;
}
