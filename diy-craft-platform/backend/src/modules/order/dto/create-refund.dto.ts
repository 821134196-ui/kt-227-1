import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateRefundDto {
  @IsUUID()
  orderId: string;

  @IsOptional()
  @IsUUID()
  orderItemId?: string;

  @IsOptional()
  @IsUUID()
  enrollmentId?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
