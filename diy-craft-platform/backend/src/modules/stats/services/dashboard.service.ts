import { DataSource } from 'typeorm';
import { CourseStatsService } from './course-stats.service';
import { MaterialStatsService } from './material-stats.service';
import { RevenueStatsService } from './revenue-stats.service';
import { UserStatsService } from './user-stats.service';
import { Order, OrderStatus } from '../../order/entities/Order';
import { Course } from '../../course/entities/Course';
import { MaterialPackage } from '../../material/entities/MaterialPackage';
import { Enrollment, EnrollmentStatus } from '../../order/entities/Enrollment';

export interface DashboardOverview {
  totalUsers: number;
  newUsersToday: number;
  totalCourses: number;
  totalOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  totalEnrollments: number;
  averageOccupancyRate: number;
  repurchaseRate: number;
  popularCourses: Array<{
    courseId: string;
    courseTitle: string;
    enrollmentCount: number;
  }>;
  recentOrders: Array<{
    orderId: string;
    orderNo: string;
    totalAmount: number;
    status: string;
    createdAt: Date;
  }>;
  lowStockMaterials: Array<{
    materialPackageId: string;
    materialName: string;
    stock: number;
    stockWarning: number;
  }>;
}

export class DashboardService {
  private dataSource: DataSource;
  private courseStatsService: CourseStatsService;
  private materialStatsService: MaterialStatsService;
  private revenueStatsService: RevenueStatsService;
  private userStatsService: UserStatsService;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
    this.courseStatsService = new CourseStatsService(dataSource);
    this.materialStatsService = new MaterialStatsService(dataSource);
    this.revenueStatsService = new RevenueStatsService(dataSource);
    this.userStatsService = new UserStatsService(dataSource);
  }

  async getOverview(instructorId?: string): Promise<DashboardOverview> {
    const userRepo = this.dataSource.getRepository(
      (await import('../../user/entities/User')).User
    );
    const courseRepo = this.dataSource.getRepository(Course);
    const orderRepo = this.dataSource.getRepository(Order);
    const enrollmentRepo = this.dataSource.getRepository(Enrollment);
    const materialRepo = this.dataSource.getRepository(MaterialPackage);

    const totalUsers = await userRepo.count();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const newUsersToday = await userRepo
      .createQueryBuilder('user')
      .where('user.createdAt >= :todayStart', { todayStart })
      .getCount();

    const totalCoursesQuery = courseRepo.createQueryBuilder('course');
    if (instructorId) {
      totalCoursesQuery.where('course.instructorId = :instructorId', { instructorId });
    }
    const totalCourses = await totalCoursesQuery.getCount();

    const totalOrdersQuery = orderRepo
      .createQueryBuilder('order')
      .where('order.status = :status', { status: OrderStatus.PAID });
    const totalOrders = await totalOrdersQuery.getCount();

    const totalRevenueResult = await orderRepo
      .createQueryBuilder('order')
      .select('COALESCE(SUM(order.totalAmount), 0)', 'total')
      .where('order.status = :status', { status: OrderStatus.PAID })
      .getRawOne();
    const totalRevenue = Number(totalRevenueResult?.total) || 0;

    const todayRevenueResult = await orderRepo
      .createQueryBuilder('order')
      .select('COALESCE(SUM(order.totalAmount), 0)', 'total')
      .where('order.status = :status', { status: OrderStatus.PAID })
      .andWhere('order.paidAt >= :todayStart', { todayStart })
      .getRawOne();
    const todayRevenue = Number(todayRevenueResult?.total) || 0;

    const totalEnrollmentsQuery = enrollmentRepo
      .createQueryBuilder('enrollment')
      .where('enrollment.status IN (:...statuses)', {
        statuses: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED],
      });
    if (instructorId) {
      totalEnrollmentsQuery
        .leftJoin(
          (await import('../../course/entities/CourseSchedule')).CourseSchedule,
          'schedule',
          'schedule.id = enrollment.courseScheduleId'
        )
        .andWhere('schedule.instructorId = :instructorId', { instructorId });
    }
    const totalEnrollments = await totalEnrollmentsQuery.getCount();

    const occupancyRates = await this.courseStatsService.getCourseOccupancyRate(instructorId);
    const averageOccupancyRate =
      occupancyRates.length > 0
        ? Math.round(
            (occupancyRates.reduce((sum, r) => sum + r.occupancyRate, 0) / occupancyRates.length) *
              100
          ) / 100
        : 0;

    const repurchaseData = await this.courseStatsService.getRepurchaseData(instructorId);
    const repurchaseRate = repurchaseData.repurchaseRate;

    const popularCourses = (await this.courseStatsService.getPopularCourses(5, instructorId)).map(
      (c) => ({
        courseId: c.courseId,
        courseTitle: c.courseTitle,
        enrollmentCount: c.enrollmentCount,
      })
    );

    const recentOrders = await orderRepo
      .createQueryBuilder('order')
      .select(['order.id', 'order.orderNo', 'order.totalAmount', 'order.status', 'order.createdAt'])
      .orderBy('order.createdAt', 'DESC')
      .limit(10)
      .getMany();

    const lowStockMaterials = (await this.materialStatsService.getLowStockMaterials())
      .slice(0, 10)
      .map((m) => ({
        materialPackageId: m.materialPackageId,
        materialName: m.materialName,
        stock: m.stock,
        stockWarning: m.stockWarning,
      }));

    return {
      totalUsers,
      newUsersToday,
      totalCourses,
      totalOrders,
      totalRevenue,
      todayRevenue,
      totalEnrollments,
      averageOccupancyRate,
      repurchaseRate,
      popularCourses,
      recentOrders: recentOrders.map((o) => ({
        orderId: o.id,
        orderNo: o.orderNo,
        totalAmount: Number(o.totalAmount) || 0,
        status: o.status,
        createdAt: o.createdAt,
      })),
      lowStockMaterials,
    };
  }
}
