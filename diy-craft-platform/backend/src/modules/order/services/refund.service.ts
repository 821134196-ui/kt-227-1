import { DataSource, QueryRunner } from 'typeorm';
import { RefundRecord, RefundStatus } from '../entities/RefundRecord';
import { RefundRecordRepository } from '../repositories/refund-record.repository';
import { OrderRepository } from '../repositories/order.repository';
import { OrderItemRepository } from '../repositories/order-item.repository';
import { EnrollmentRepository } from '../repositories/enrollment.repository';
import { PaymentRecordRepository } from '../repositories/payment-record.repository';
import { CourseScheduleRepository } from '../../course/repositories/course-schedule.repository';
import { MaterialSkuRepository } from '../../material/repositories/material-sku.repository';
import { MaterialPackageRepository } from '../../material/repositories/material-package.repository';
import { CreateRefundDto } from '../dto/create-refund.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { calculateRefundAmount } from '../constants/refund-rules';
import { Order, OrderStatus } from '../entities/Order';
import { OrderItemType } from '../entities/OrderItem';
import { EnrollmentStatus } from '../entities/Enrollment';
import { PaymentStatus } from '../entities/PaymentRecord';

export interface PaginatedRefunds {
  refunds: RefundRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export class RefundService {
  private refundRecordRepository: RefundRecordRepository;
  private orderRepository: OrderRepository;
  private orderItemRepository: OrderItemRepository;
  private enrollmentRepository: EnrollmentRepository;
  private paymentRecordRepository: PaymentRecordRepository;
  private courseScheduleRepository: CourseScheduleRepository;
  private materialSkuRepository: MaterialSkuRepository;
  private materialPackageRepository: MaterialPackageRepository;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.refundRecordRepository = new RefundRecordRepository(dataSource);
    this.orderRepository = new OrderRepository(dataSource);
    this.orderItemRepository = new OrderItemRepository(dataSource);
    this.enrollmentRepository = new EnrollmentRepository(dataSource);
    this.paymentRecordRepository = new PaymentRecordRepository(dataSource);
    this.courseScheduleRepository = new CourseScheduleRepository(dataSource);
    this.materialSkuRepository = new MaterialSkuRepository(dataSource);
    this.materialPackageRepository = new MaterialPackageRepository(dataSource);
    this.dataSource = dataSource;
  }

  private generateRefundNo(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `REF${timestamp}${random}`;
  }

  async createRefund(userId: string, dto: CreateRefundDto): Promise<RefundRecord> {
    const order = await this.orderRepository.findByIdWithItems(dto.orderId);
    if (!order) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
    }
    if (order.userId !== userId) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权操作该订单');
    }
    if (order.status !== OrderStatus.PAID && order.status !== OrderStatus.PARTIAL_REFUND) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该订单状态不可申请退款');
    }

    let refundAmount = 0;
    let orderItemId = dto.orderItemId;
    let enrollmentId = dto.enrollmentId;

    if (dto.enrollmentId) {
      const enrollment = await this.enrollmentRepository.findByIdWithRelations(dto.enrollmentId);
      if (!enrollment) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '报名记录不存在');
      }
      if (enrollment.orderId !== dto.orderId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '报名记录与订单不匹配');
      }
      if (enrollment.status !== EnrollmentStatus.ENROLLED) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '该报名状态不可退款');
      }
      if (!enrollment.schedule) {
        throw new BusinessException(ErrorCode.INTERNAL_ERROR, '课程排期信息缺失');
      }
      if (!orderItemId) {
        orderItemId = enrollment.orderItemId;
      }

      const orderItem = order.items.find((item) => item.id === orderItemId);
      if (!orderItem) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单项不存在');
      }

      const { amount } = calculateRefundAmount(orderItem.subtotal, enrollment.schedule.startTime);
      refundAmount = amount;
    } else if (dto.orderItemId) {
      const orderItem = order.items.find((item) => item.id === dto.orderItemId);
      if (!orderItem) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单项不存在');
      }

      if (orderItem.itemType === OrderItemType.MATERIAL_SKU) {
        refundAmount = orderItem.subtotal;
      } else if (orderItem.itemType === OrderItemType.COURSE_SCHEDULE) {
        const enrollment = await this.enrollmentRepository.findByOrderItemId(dto.orderItemId);
        if (!enrollment || !enrollment.schedule) {
          throw new BusinessException(ErrorCode.INTERNAL_ERROR, '报名或排期信息缺失');
        }
        if (!enrollmentId) {
          enrollmentId = enrollment.id;
        }
        const { amount } = calculateRefundAmount(orderItem.subtotal, enrollment.schedule.startTime);
        refundAmount = amount;
      }
    } else {
      refundAmount = order.totalAmount;
    }

    const refundRecord = new RefundRecord();
    refundRecord.orderId = dto.orderId;
    refundRecord.orderItemId = orderItemId;
    refundRecord.enrollmentId = enrollmentId;
    refundRecord.refundNo = this.generateRefundNo();
    refundRecord.amount = refundAmount;
    refundRecord.reason = dto.reason;
    refundRecord.status = RefundStatus.PENDING;

    return this.refundRecordRepository.save(refundRecord);
  }

  async approveRefund(refundId: string): Promise<RefundRecord> {
    const refund = await this.refundRecordRepository.findByIdWithRelations(refundId);
    if (!refund) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '退款记录不存在');
    }
    if (refund.status !== RefundStatus.PENDING) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该退款已处理');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.refundRecordRepository.updateStatus(refundId, RefundStatus.APPROVED, new Date());

      if (refund.enrollmentId) {
        const enrollment = await this.enrollmentRepository.findByIdWithRelations(refund.enrollmentId);
        if (enrollment && enrollment.status === EnrollmentStatus.ENROLLED) {
          await this.courseScheduleRepository.decrementEnrolledCount(enrollment.courseScheduleId);
          await this.enrollmentRepository.updateStatus(
            enrollment.id,
            EnrollmentStatus.REFUNDED,
            new Date(),
            refund.amount
          );
        }
      }

      if (refund.orderItemId) {
        const orderItem = await this.orderItemRepository.findById(refund.orderItemId);
        if (orderItem && orderItem.itemType === OrderItemType.MATERIAL_SKU) {
          const sku = await this.materialSkuRepository.findOne({ where: { id: orderItem.itemId } });
          if (sku) {
            await this.materialSkuRepository.updateStock(sku.id, sku.stock + orderItem.quantity);
            const newPackageStock = await this.materialSkuRepository.sumStockByPackageId(sku.materialPackageId);
            await this.materialPackageRepository.updateStock(sku.materialPackageId, newPackageStock);
          }
        }
      }

      const order = await this.orderRepository.findByIdWithItems(refund.orderId);
      if (order) {
        const hasMorePaidItems = order.items.some((item) => {
          if (!refund.orderItemId) return false;
          return item.id !== refund.orderItemId;
        });
        if (!refund.orderItemId || !hasMorePaidItems) {
          await this.orderRepository.updateStatus(order.id, OrderStatus.REFUNDED);
        } else {
          await this.orderRepository.updateStatus(order.id, OrderStatus.PARTIAL_REFUND);
        }
      }

      await this.refundRecordRepository.updateStatus(refundId, RefundStatus.COMPLETED, undefined, new Date());

      await queryRunner.commitTransaction();

      const updated = await this.refundRecordRepository.findByIdWithRelations(refundId);
      return updated!;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async rejectRefund(refundId: string, reason?: string): Promise<RefundRecord> {
    const refund = await this.refundRecordRepository.findByIdWithRelations(refundId);
    if (!refund) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '退款记录不存在');
    }
    if (refund.status !== RefundStatus.PENDING) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该退款已处理');
    }

    await this.refundRecordRepository.updateStatus(refundId, RefundStatus.REJECTED);

    const updated = await this.refundRecordRepository.findByIdWithRelations(refundId);
    return updated!;
  }

  async getRefundById(refundId: string): Promise<RefundRecord | null> {
    return this.refundRecordRepository.findByIdWithRelations(refundId);
  }

  async getRefundByNo(refundNo: string): Promise<RefundRecord | null> {
    return this.refundRecordRepository.findByRefundNo(refundNo);
  }

  async getOrderRefunds(orderId: string): Promise<RefundRecord[]> {
    return this.refundRecordRepository.findByOrderId(orderId);
  }

  async getUserRefunds(
    userId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedRefunds> {
    const { refunds, total } = await this.refundRecordRepository.findByUserId(userId, page, pageSize);
    return { refunds, total, page, pageSize };
  }
}
