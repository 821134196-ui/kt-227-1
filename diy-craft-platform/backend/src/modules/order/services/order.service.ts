import { DataSource, QueryRunner } from 'typeorm';
import { Order, OrderStatus, PaymentMethod } from '../entities/Order';
import { OrderItem, OrderItemType } from '../entities/OrderItem';
import { OrderRepository } from '../repositories/order.repository';
import { OrderItemRepository } from '../repositories/order-item.repository';
import { EnrollmentRepository } from '../repositories/enrollment.repository';
import { CourseScheduleRepository } from '../../course/repositories/course-schedule.repository';
import { MaterialSkuRepository } from '../../material/repositories/material-sku.repository';
import { MaterialPackageRepository } from '../../material/repositories/material-package.repository';
import { CreateOrderDto } from '../dto/create-order.dto';
import { QueryOrderDto } from '../dto/query-order.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { ScheduleStatus } from '../../course/entities/CourseSchedule';
import { EnrollmentStatus } from '../entities/Enrollment';

export interface PaginatedOrders {
  orders: Order[];
  total: number;
  page: number;
  pageSize: number;
}

export class OrderService {
  private orderRepository: OrderRepository;
  private orderItemRepository: OrderItemRepository;
  private enrollmentRepository: EnrollmentRepository;
  private courseScheduleRepository: CourseScheduleRepository;
  private materialSkuRepository: MaterialSkuRepository;
  private materialPackageRepository: MaterialPackageRepository;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.orderRepository = new OrderRepository(dataSource);
    this.orderItemRepository = new OrderItemRepository(dataSource);
    this.enrollmentRepository = new EnrollmentRepository(dataSource);
    this.courseScheduleRepository = new CourseScheduleRepository(dataSource);
    this.materialSkuRepository = new MaterialSkuRepository(dataSource);
    this.materialPackageRepository = new MaterialPackageRepository(dataSource);
    this.dataSource = dataSource;
  }

  private generateOrderNo(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORD${timestamp}${random}`;
  }

  async createOrder(userId: string, dto: CreateOrderDto): Promise<Order> {
    if (!dto.scheduleId && (!dto.materialSkuItems || dto.materialSkuItems.length === 0)) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '至少选择一个课程排期或材料');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const orderItems: OrderItem[] = [];
      let totalAmount = 0;

      if (dto.scheduleId) {
        const schedule = await this.courseScheduleRepository.findOne({
          where: { id: dto.scheduleId },
          relations: ['course'],
        });
        if (!schedule) {
          throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程排期不存在');
        }
        if (schedule.status !== ScheduleStatus.CONFIRMED) {
          throw new BusinessException(ErrorCode.PARAM_ERROR, '该课程排期不可报名');
        }
        if (schedule.enrolledCount >= schedule.maxCapacity) {
          throw new BusinessException(ErrorCode.INSUFFICIENT_QUOTA, '该课程排期名额已满');
        }

        const alreadyEnrolled = await this.enrollmentRepository.existsByUserIdAndScheduleId(
          userId,
          dto.scheduleId
        );
        if (alreadyEnrolled) {
          throw new BusinessException(ErrorCode.PARAM_ERROR, '您已报名该课程排期');
        }

        const price = schedule.course?.price ?? 0;
        const orderItem = new OrderItem();
        orderItem.itemType = OrderItemType.COURSE_SCHEDULE;
        orderItem.itemId = dto.scheduleId;
        orderItem.itemName = schedule.course?.title || '课程';
        orderItem.unitPrice = price;
        orderItem.quantity = 1;
        orderItem.subtotal = price;
        orderItems.push(orderItem);
        totalAmount += price;
      }

      if (dto.materialSkuItems && dto.materialSkuItems.length > 0) {
        for (const skuItem of dto.materialSkuItems) {
          const sku = await this.materialSkuRepository.findOne({
            where: { id: skuItem.skuId },
            relations: ['materialPackage'],
          });
          if (!sku) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, `材料SKU不存在: ${skuItem.skuId}`);
          }
          if (sku.stock < skuItem.quantity) {
            throw new BusinessException(ErrorCode.INSUFFICIENT_STOCK, `材料库存不足: ${sku.name}`);
          }

          const orderItem = new OrderItem();
          orderItem.itemType = OrderItemType.MATERIAL_SKU;
          orderItem.itemId = skuItem.skuId;
          orderItem.itemName = sku.name;
          orderItem.unitPrice = sku.price;
          orderItem.quantity = skuItem.quantity;
          orderItem.subtotal = sku.price * skuItem.quantity;
          orderItems.push(orderItem);
          totalAmount += orderItem.subtotal;
        }
      }

      const order = new Order();
      order.orderNo = this.generateOrderNo();
      order.userId = userId;
      order.totalAmount = totalAmount;
      order.status = OrderStatus.PENDING;
      order.paymentMethod = dto.paymentMethod;
      order.remark = dto.remark;
      order.items = orderItems;

      const savedOrder = await queryRunner.manager.save(order);
      await queryRunner.commitTransaction();

      return this.orderRepository.findByIdWithItems(savedOrder.id) as Promise<Order>;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    return this.orderRepository.findByIdWithItems(orderId);
  }

  async getOrderByNo(orderNo: string): Promise<Order | null> {
    return this.orderRepository.findByOrderNo(orderNo);
  }

  async getUserOrders(
    userId: string,
    page = 1,
    pageSize = 10,
    query?: QueryOrderDto
  ): Promise<PaginatedOrders> {
    const { orders, total } = await this.orderRepository.findByUserId(userId, page, pageSize, query);
    return { orders, total, page, pageSize };
  }

  async getAllOrders(
    page = 1,
    pageSize = 10,
    query?: QueryOrderDto
  ): Promise<PaginatedOrders> {
    const { orders, total } = await this.orderRepository.findAll(page, pageSize, query);
    return { orders, total, page, pageSize };
  }

  async cancelOrder(orderId: string, userId: string): Promise<boolean> {
    const order = await this.orderRepository.findByIdWithItems(orderId);
    if (!order) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
    }
    if (order.userId !== userId) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权操作该订单');
    }
    if (order.status !== OrderStatus.PENDING) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '只能取消待支付订单');
    }

    return this.orderRepository.updateStatus(orderId, OrderStatus.CANCELLED);
  }

  async adminCancelOrder(orderId: string): Promise<boolean> {
    const order = await this.orderRepository.findByIdWithItems(orderId);
    if (!order) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
    }
    if (order.status === OrderStatus.CANCELLED || order.status === OrderStatus.REFUNDED) {
      return true;
    }

    if (order.status === OrderStatus.PAID) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '已支付订单请走退款流程');
    }

    return this.orderRepository.updateStatus(orderId, OrderStatus.CANCELLED);
  }
}
