import { IsString, IsNumber, IsEnum, IsUUID, IsOptional, Min, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { MaterialPackageStatus } from '../entities/MaterialPackage';
import { MaterialSKUStatus } from '../entities/MaterialSKU';

export class QueryMaterialPackageDto {
  @IsUUID()
  @IsOptional()
  courseId?: string;

  @IsEnum(MaterialPackageStatus)
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isSoldSeparately?: boolean;

  @IsString()
  @IsOptional()
  keyword?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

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

export class QueryMaterialSkuDto {
  @IsUUID()
  @IsOptional()
  materialPackageId?: string;

  @IsUUID()
  @IsOptional()
  materialItemId?: string;

  @IsEnum(MaterialSKUStatus)
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  keyword?: string;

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

export class QueryStockLogDto {
  @IsUUID()
  @IsOptional()
  materialPackageId?: string;

  @IsUUID()
  @IsOptional()
  materialSkuId?: string;

  @IsString()
  @IsOptional()
  changeType?: string;

  @IsString()
  @IsOptional()
  targetType?: string;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;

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
