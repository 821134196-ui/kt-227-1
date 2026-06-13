import { IsOptional, IsString, IsEnum } from 'class-validator';
import { OrderStatus } from '../entities/Order';

export class QueryOrderDto {
  @IsOptional()
  @IsString()
  orderNo?: string;

  @IsOptional()
  @IsEnum(OrderStatus, { message: '订单状态不正确' })
  status?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}
