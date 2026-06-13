import { IsString, IsEnum, IsOptional, IsNumber } from 'class-validator';
import { PaymentStatus } from '../entities/PaymentRecord';

export class PaymentCallbackDto {
  @IsString()
  paymentNo: string;

  @IsString()
  orderId: string;

  @IsEnum(PaymentStatus, { message: '支付状态不正确' })
  status: string;

  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  callbackData?: Record<string, unknown>;
}
