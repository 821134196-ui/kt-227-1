import { DataSource, QueryRunner } from 'typeorm';
import { PaymentRecord, PaymentStatus } from '../entities/PaymentRecord';
import { PaymentRecordRepository } from '../repositories/payment-record.repository';
import { OrderRepository } from '../repositories/order.repository';
import { OrderItemRepository } from '../repositories/order-item.repository';
import { MaterialSkuRepository } from '../../material/repositories/material-sku.repository';
import { MaterialPackageRepository } from '../../material/repositories/material-package.repository';
import { EnrollmentService } from './enrollment.service';
import { PaymentCallbackDto } from '../dto/payment-callback.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { OrderStatus } from '../entities/Order';
import { OrderItemType } from '../entities/OrderItem';
import { PaymentMethod } from '../entities/Order';

export interface PaymentResult {
  paymentRecord: PaymentRecord;
  success: boolean;
}

export class PaymentService {
  private paymentRecordRepository: PaymentRecordRepository;
  private orderRepository: OrderRepository;
  private orderItemRepository: OrderItemRepository;
  private materialSkuRepository: MaterialSkuRepository;
  private materialPackageRepository: MaterialPackageRepository;
  private enrollmentService: EnrollmentService;
  private dataSource: DataSource;

  private mockSuccessRate = 0.9;

  constructor(dataSource: DataSource) {
    this.paymentRecordRepository = new PaymentRecordRepository(dataSource);
    this.orderRepository = new OrderRepository(dataSource);
    this.orderItemRepository = new OrderItemRepository(dataSource);
    this.materialSkuRepository = new MaterialSkuRepository(dataSource);
    this.materialPackageRepository = new MaterialPackageRepository(dataSource);
    this.enrollmentService = new EnrollmentService(dataSource);
    this.dataSource = dataSource;
  }

  private generatePaymentNo(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PAY${timestamp}${random}`;
  }

  async createPayment(
    orderId: string,
    paymentMethod: PaymentMethod | string
  ): Promise<{ paymentRecord: PaymentRecord; paymentNo: string }> {
    const order = await this.orderRepository.findByIdWithItems(orderId);
    if (!order) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
    }
    if (order.status === OrderStatus.PAID) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '订单已支付');
    }
    if (order.status === OrderStatus.CANCELLED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '订单已取消');
    }

    const paymentNo = this.generatePaymentNo();
    const paymentRecord = new PaymentRecord();
    paymentRecord.orderId = orderId;
    paymentRecord.paymentNo = paymentNo;
    paymentRecord.paymentMethod = paymentMethod;
    paymentRecord.amount = order.totalAmount;
    paymentRecord.status = PaymentStatus.PENDING;

    const saved = await this.paymentRecordRepository.save(paymentRecord);
    return { paymentRecord: saved, paymentNo };
  }

  async processSandboxPayment(paymentNo: string): Promise<PaymentResult> {
    const paymentRecord = await this.paymentRecordRepository.findByPaymentNo(paymentNo);
    if (!paymentRecord) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '支付记录不存在');
    }
    if (paymentRecord.status !== PaymentStatus.PENDING) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该支付已处理');
    }

    const success = Math.random() < this.mockSuccessRate;
    const paidAt = new Date();

    if (success) {
      await this.handlePaymentSuccess({
        paymentNo,
        orderId: paymentRecord.orderId,
        status: PaymentStatus.SUCCESS,
        amount: paymentRecord.amount,
        callbackData: { sandbox: true, processedAt: paidAt.toISOString() },
      });

      const updated = await this.paymentRecordRepository.findByPaymentNo(paymentNo);
      return { paymentRecord: updated!, success: true };
    } else {
      await this.paymentRecordRepository.updateStatus(
        paymentRecord.id,
        PaymentStatus.FAILED,
        undefined,
        { sandbox: true, processedAt: paidAt.toISOString(), reason: '模拟支付失败' }
      );

      const updated = await this.paymentRecordRepository.findByPaymentNo(paymentNo);
      return { paymentRecord: updated!, success: false };
    }
  }

  async handlePaymentSuccess(dto: PaymentCallbackDto): Promise<PaymentRecord> {
    const paymentRecord = await this.paymentRecordRepository.findByPaymentNo(dto.paymentNo);
    if (!paymentRecord) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '支付记录不存在');
    }
    if (paymentRecord.status === PaymentStatus.SUCCESS) {
      return paymentRecord;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const paidAt = dto.transactionId ? new Date() : new Date();
      await this.paymentRecordRepository.updateStatus(
        paymentRecord.id,
        PaymentStatus.SUCCESS,
        paidAt,
        dto.callbackData
      );

      const order = await this.orderRepository.findByIdWithItems(paymentRecord.orderId);
      if (!order) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
      }

      await this.orderRepository.markAsPaid(order.id, paidAt, paymentRecord.paymentMethod);

      for (const item of order.items) {
        if (item.itemType === OrderItemType.MATERIAL_SKU) {
          const sku = await this.materialSkuRepository.findOne({
            where: { id: item.itemId },
          });
          if (sku) {
            if (sku.stock < item.quantity) {
              throw new BusinessException(ErrorCode.INSUFFICIENT_STOCK, `材料库存不足: ${sku.name}`);
            }
            await this.materialSkuRepository.updateStock(sku.id, sku.stock - item.quantity);

            const newPackageStock = await this.materialSkuRepository.sumStockByPackageId(sku.materialPackageId);
            await this.materialPackageRepository.updateStock(sku.materialPackageId, newPackageStock);
          }
        }
      }

      await this.enrollmentService.createEnrollmentsFromOrder(order.id, queryRunner);

      await queryRunner.commitTransaction();

      const updated = await this.paymentRecordRepository.findByPaymentNo(dto.paymentNo);
      return updated!;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getPaymentByNo(paymentNo: string): Promise<PaymentRecord | null> {
    return this.paymentRecordRepository.findByPaymentNo(paymentNo);
  }

  async getOrderPayments(orderId: string): Promise<PaymentRecord[]> {
    return this.paymentRecordRepository.findByOrderId(orderId);
  }
}
