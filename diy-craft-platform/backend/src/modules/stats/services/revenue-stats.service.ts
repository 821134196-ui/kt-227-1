import { DataSource } from 'typeorm';
import { Order, OrderStatus } from '../../order/entities/Order';
import { OrderItem, OrderItemType } from '../../order/entities/OrderItem';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import { Course } from '../../course/entities/Course';
import { Instructor } from '../../user/entities/Instructor';

export type RevenueTrendGranularity = 'day' | 'week' | 'month';

export interface RevenueTrendPoint {
  date: string;
  totalRevenue: number;
  courseRevenue: number;
  materialRevenue: number;
  orderCount: number;
}

export interface RevenueDistribution {
  courseRevenue: number;
  coursePercentage: number;
  materialRevenue: number;
  materialPercentage: number;
}

export interface InstructorRevenue {
  instructorId: string;
  instructorName: string;
  courseRevenue: number;
  materialRevenue: number;
  totalRevenue: number;
  studentCount: number;
  courseCount: number;
}

export class RevenueStatsService {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async getRevenueTrend(
    granularity: RevenueTrendGranularity = 'day',
    startDate?: string,
    endDate?: string,
    instructorId?: string
  ): Promise<RevenueTrendPoint[]> {
    const orderRepo = this.dataSource.getRepository(Order);
    const orderItemRepo = this.dataSource.getRepository(OrderItem);

    let dateFormat = '%Y-%m-%d';
    if (granularity === 'week') {
      dateFormat = '%Y-%u';
    } else if (granularity === 'month') {
      dateFormat = '%Y-%m';
    }

    let dateGroupExpr: string;
    const driver = this.dataSource.options.type;

    if (driver === 'mysql' || driver === 'mariadb') {
      if (granularity === 'week') {
        dateGroupExpr = `DATE_FORMAT(order.paidAt, '%Y-%v')`;
      } else if (granularity === 'month') {
        dateGroupExpr = `DATE_FORMAT(order.paidAt, '%Y-%m')`;
      } else {
        dateGroupExpr = `DATE_FORMAT(order.paidAt, '%Y-%m-%d')`;
      }
    } else if (driver === 'postgres') {
      if (granularity === 'week') {
        dateGroupExpr = `TO_CHAR(order.paidAt, 'IYYY-IW')`;
      } else if (granularity === 'month') {
        dateGroupExpr = `TO_CHAR(order.paidAt, 'YYYY-MM')`;
      } else {
        dateGroupExpr = `TO_CHAR(order.paidAt, 'YYYY-MM-DD')`;
      }
    } else {
      dateGroupExpr = `DATE(order.paidAt)`;
    }

    const queryBuilder = orderItemRepo
      .createQueryBuilder('orderItem')
      .leftJoin(Order, 'order', 'order.id = orderItem.orderId')
      .select([
        `${dateGroupExpr} as date`,
        `COALESCE(SUM(CASE WHEN orderItem.itemType = '${OrderItemType.COURSE_SCHEDULE}' THEN orderItem.subtotal ELSE 0 END), 0) as courseRevenue`,
        `COALESCE(SUM(CASE WHEN orderItem.itemType IN ('${OrderItemType.MATERIAL_PACKAGE}', '${OrderItemType.MATERIAL_SKU}') THEN orderItem.subtotal ELSE 0 END), 0) as materialRevenue`,
        `COALESCE(SUM(orderItem.subtotal), 0) as totalRevenue`,
        `COUNT(DISTINCT order.id) as orderCount`,
      ])
      .where('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
      .andWhere('order.paidAt IS NOT NULL');

    if (startDate) {
      queryBuilder.andWhere('order.paidAt >= :startDate', { startDate });
    }
    if (endDate) {
      queryBuilder.andWhere('order.paidAt <= :endDate', { endDate });
    }

    if (instructorId) {
      queryBuilder
        .leftJoin(CourseSchedule, 'schedule', 'schedule.id = orderItem.itemId')
        .andWhere(
          `(orderItem.itemType = '${OrderItemType.COURSE_SCHEDULE}' AND schedule.instructorId = :instructorId) OR orderItem.itemType != '${OrderItemType.COURSE_SCHEDULE}'`,
          { instructorId }
        );
    }

    const results = await queryBuilder
      .groupBy(`${dateGroupExpr}`)
      .orderBy(`${dateGroupExpr}`, 'ASC')
      .getRawMany();

    return results.map((r) => ({
      date: r.date,
      totalRevenue: Number(r.totalRevenue) || 0,
      courseRevenue: Number(r.courseRevenue) || 0,
      materialRevenue: Number(r.materialRevenue) || 0,
      orderCount: Number(r.orderCount) || 0,
    }));
  }

  async getRevenueDistribution(instructorId?: string): Promise<RevenueDistribution> {
    const orderItemRepo = this.dataSource.getRepository(OrderItem);

    const queryBuilder = orderItemRepo
      .createQueryBuilder('orderItem')
      .leftJoin(Order, 'order', 'order.id = orderItem.orderId')
      .select([
        `COALESCE(SUM(CASE WHEN orderItem.itemType = '${OrderItemType.COURSE_SCHEDULE}' THEN orderItem.subtotal ELSE 0 END), 0) as courseRevenue`,
        `COALESCE(SUM(CASE WHEN orderItem.itemType IN ('${OrderItemType.MATERIAL_PACKAGE}', '${OrderItemType.MATERIAL_SKU}') THEN orderItem.subtotal ELSE 0 END), 0) as materialRevenue`,
      ])
      .where('order.status = :orderStatus', { orderStatus: OrderStatus.PAID });

    if (instructorId) {
      queryBuilder
        .leftJoin(CourseSchedule, 'schedule', 'schedule.id = orderItem.itemId')
        .andWhere(
          `(orderItem.itemType = '${OrderItemType.COURSE_SCHEDULE}' AND schedule.instructorId = :instructorId) OR orderItem.itemType != '${OrderItemType.COURSE_SCHEDULE}'`,
          { instructorId }
        );
    }

    const result = await queryBuilder.getRawOne();

    const courseRevenue = Number(result?.courseRevenue) || 0;
    const materialRevenue = Number(result?.materialRevenue) || 0;
    const total = courseRevenue + materialRevenue;

    return {
      courseRevenue,
      materialRevenue,
      coursePercentage: total > 0 ? Math.round((courseRevenue / total) * 10000) / 100 : 0,
      materialPercentage: total > 0 ? Math.round((materialRevenue / total) * 10000) / 100 : 0,
    };
  }

  async getInstructorRevenue(instructorId?: string): Promise<InstructorRevenue[]> {
    const orderItemRepo = this.dataSource.getRepository(OrderItem);
    const instructorRepo = this.dataSource.getRepository(Instructor);
    const enrollmentRepo = this.dataSource.getRepository(
      (await import('../../order/entities/Enrollment')).Enrollment
    );
    const { EnrollmentStatus } = await import('../../order/entities/Enrollment');

    let instructorIds: string[] = [];
    if (instructorId) {
      instructorIds = [instructorId];
    } else {
      const allInstructors = await instructorRepo.find({ select: ['id'] });
      instructorIds = allInstructors.map((i) => i.id);
    }

    const results: InstructorRevenue[] = [];

    for (const instId of instructorIds) {
      const instructor = await instructorRepo.findOne({ where: { id: instId } });
      if (!instructor) continue;

      const courseRevenueResult = await orderItemRepo
        .createQueryBuilder('orderItem')
        .leftJoin(Order, 'order', 'order.id = orderItem.orderId')
        .leftJoin(CourseSchedule, 'schedule', 'schedule.id = orderItem.itemId')
        .select('COALESCE(SUM(orderItem.subtotal), 0) as courseRevenue')
        .where('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
        .andWhere('orderItem.itemType = :itemType', { itemType: OrderItemType.COURSE_SCHEDULE })
        .andWhere('schedule.instructorId = :instructorId', { instructorId: instId })
        .getRawOne();

      const courseRevenue = Number(courseRevenueResult?.courseRevenue) || 0;

      const materialRevenueResult = await orderItemRepo
        .createQueryBuilder('orderItem')
        .leftJoin(Order, 'order', 'order.id = orderItem.orderId')
        .leftJoin(
          (await import('../../material/entities/MaterialPackage')).MaterialPackage,
          'material',
          'material.id = orderItem.itemId'
        )
        .leftJoin(Course, 'course', 'course.id = material.courseId')
        .select('COALESCE(SUM(orderItem.subtotal), 0) as materialRevenue')
        .where('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
        .andWhere('orderItem.itemType = :itemType', { itemType: OrderItemType.MATERIAL_PACKAGE })
        .andWhere('course.instructorId = :instructorId', { instructorId: instId })
        .getRawOne();

      const materialRevenue = Number(materialRevenueResult?.materialRevenue) || 0;

      const studentCountResult = await enrollmentRepo
        .createQueryBuilder('enrollment')
        .leftJoin(CourseSchedule, 'schedule', 'schedule.id = enrollment.courseScheduleId')
        .select('COUNT(DISTINCT enrollment.userId) as studentCount')
        .where('enrollment.status IN (:...statuses)', {
          statuses: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED],
        })
        .andWhere('schedule.instructorId = :instructorId', { instructorId: instId })
        .getRawOne();

      const studentCount = Number(studentCountResult?.studentCount) || 0;

      const courseCountResult = await this.dataSource
        .getRepository(Course)
        .createQueryBuilder('course')
        .select('COUNT(DISTINCT course.id) as courseCount')
        .where('course.instructorId = :instructorId', { instructorId: instId })
        .getRawOne();

      const courseCount = Number(courseCountResult?.courseCount) || 0;

      results.push({
        instructorId: instructor.id,
        instructorName: instructor.name,
        courseRevenue,
        materialRevenue,
        totalRevenue: courseRevenue + materialRevenue,
        studentCount,
        courseCount,
      });
    }

    return results.sort((a, b) => b.totalRevenue - a.totalRevenue);
  }
}
