import { DataSource, QueryRunner } from 'typeorm';
import { Enrollment, EnrollmentStatus } from '../entities/Enrollment';
import { EnrollmentRepository } from '../repositories/enrollment.repository';
import { OrderRepository } from '../repositories/order.repository';
import { OrderItemRepository } from '../repositories/order-item.repository';
import { CourseScheduleRepository } from '../../course/repositories/course-schedule.repository';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { calculateRefundAmount } from '../constants/refund-rules';
import { OrderItemType } from '../entities/OrderItem';
import { OrderStatus } from '../entities/Order';

export interface PaginatedEnrollments {
  enrollments: Enrollment[];
  total: number;
  page: number;
  pageSize: number;
}

export class EnrollmentService {
  private enrollmentRepository: EnrollmentRepository;
  private orderRepository: OrderRepository;
  private orderItemRepository: OrderItemRepository;
  private courseScheduleRepository: CourseScheduleRepository;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.enrollmentRepository = new EnrollmentRepository(dataSource);
    this.orderRepository = new OrderRepository(dataSource);
    this.orderItemRepository = new OrderItemRepository(dataSource);
    this.courseScheduleRepository = new CourseScheduleRepository(dataSource);
    this.dataSource = dataSource;
  }

  async createEnrollmentsFromOrder(orderId: string, queryRunner?: QueryRunner): Promise<Enrollment[]> {
    const runner = queryRunner || this.dataSource.createQueryRunner();
    if (!queryRunner) {
      await runner.connect();
    }

    try {
      const order = await this.orderRepository.findByIdWithItems(orderId);
      if (!order) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
      }

      const enrollments: Enrollment[] = [];
      const enrolledAt = new Date();

      for (const item of order.items) {
        if (item.itemType === OrderItemType.COURSE_SCHEDULE) {
          const schedule = await this.courseScheduleRepository.findOne({
            where: { id: item.itemId },
          });
          if (!schedule) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程排期不存在');
          }

          const incrementSuccess = await this.courseScheduleRepository.incrementEnrolledCount(item.itemId);
          if (!incrementSuccess) {
            throw new BusinessException(ErrorCode.INSUFFICIENT_QUOTA, '课程排期名额不足');
          }

          const enrollment = new Enrollment();
          enrollment.orderId = orderId;
          enrollment.orderItemId = item.id;
          enrollment.userId = order.userId;
          enrollment.courseScheduleId = item.itemId;
          enrollment.status = EnrollmentStatus.ENROLLED;
          enrollment.enrolledAt = enrolledAt;
          enrollment.refundAmount = 0;

          const savedEnrollment = await runner.manager.save(enrollment);
          enrollments.push(savedEnrollment);
        }
      }

      if (!queryRunner) {
        await runner.commitTransaction();
      }
      return enrollments;
    } catch (error) {
      if (!queryRunner) {
        await runner.rollbackTransaction();
      }
      throw error;
    } finally {
      if (!queryRunner) {
        await runner.release();
      }
    }
  }

  async getUserEnrollments(
    userId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedEnrollments> {
    const { enrollments, total } = await this.enrollmentRepository.findByUserId(userId, page, pageSize);
    return { enrollments, total, page, pageSize };
  }

  async getEnrollmentById(enrollmentId: string): Promise<Enrollment | null> {
    return this.enrollmentRepository.findByIdWithRelations(enrollmentId);
  }

  async getScheduleEnrollments(scheduleId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.findByScheduleId(scheduleId);
  }

  async cancelEnrollment(
    enrollmentId: string,
    userId: string
  ): Promise<{ enrollment: Enrollment; refundAmount: number }> {
    const enrollment = await this.enrollmentRepository.findByIdWithRelations(enrollmentId);
    if (!enrollment) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '报名记录不存在');
    }
    if (enrollment.userId !== userId) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权操作该报名');
    }
    if (enrollment.status !== EnrollmentStatus.ENROLLED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该报名状态不可取消');
    }
    if (!enrollment.schedule) {
      throw new BusinessException(ErrorCode.INTERNAL_ERROR, '课程排期信息缺失');
    }

    const orderItem = await this.orderItemRepository.findById(enrollment.orderItemId);
    if (!orderItem) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单项不存在');
    }

    const { amount: refundAmount } = calculateRefundAmount(
      orderItem.subtotal,
      enrollment.schedule.startTime
    );

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const decrementSuccess = await this.courseScheduleRepository.decrementEnrolledCount(
        enrollment.courseScheduleId
      );
      if (!decrementSuccess) {
        throw new BusinessException(ErrorCode.INTERNAL_ERROR, '取消报名失败');
      }

      const updateSuccess = await this.enrollmentRepository.updateStatus(
        enrollmentId,
        EnrollmentStatus.CANCELLED,
        new Date(),
        refundAmount
      );
      if (!updateSuccess) {
        throw new BusinessException(ErrorCode.INTERNAL_ERROR, '更新报名状态失败');
      }

      await queryRunner.commitTransaction();

      const updatedEnrollment = await this.enrollmentRepository.findByIdWithRelations(enrollmentId);
      return {
        enrollment: updatedEnrollment!,
        refundAmount,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async checkEnrollment(userId: string, scheduleId: string): Promise<boolean> {
    return this.enrollmentRepository.existsByUserIdAndScheduleId(userId, scheduleId);
  }
}
