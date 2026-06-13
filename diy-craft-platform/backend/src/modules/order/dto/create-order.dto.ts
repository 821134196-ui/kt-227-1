import { IsArray, IsOptional, IsString, IsEnum, IsInt, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../entities/Order';

export class MaterialSkuItemDto {
  @IsString()
  skuId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  scheduleId?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MaterialSkuItemDto)
  materialSkuItems?: MaterialSkuItemDto[];

  @IsEnum(PaymentMethod, { message: '支付方式不正确' })
  paymentMethod: string;

  @IsOptional()
  @IsString()
  remark?: string;
}
