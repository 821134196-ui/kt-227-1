import { DataSource, In, Brackets } from 'typeorm';
import { Course } from '../../course/entities/Course';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import { CourseCategory } from '../../course/entities/CourseCategory';
import { Enrollment, EnrollmentStatus } from '../../order/entities/Enrollment';
import { Order, OrderStatus } from '../../order/entities/Order';
import { UserRole } from '../../user/entities/User';

export interface CourseOccupancyRate {
  courseId: string;
  courseTitle: string;
  scheduleId?: string;
  enrolledCount: number;
  maxCapacity: number;
  occupancyRate: number;
}

export interface PopularCourse {
  courseId: string;
  courseTitle: string;
  enrollmentCount: number;
  totalRevenue: number;
}

export interface CategoryCourseCount {
  categoryId: string;
  categoryName: string;
  courseCount: number;
}

export interface RepurchaseData {
  totalUsers: number;
  repurchaseUsers: number;
  repurchaseRate: number;
  byCourse: Array<{
    courseId: string;
    courseTitle: string;
    totalBuyers: number;
    repeatBuyers: number;
    repeatRate: number;
  }>;
  byCategory: Array<{
    categoryId: string;
    categoryName: string;
    totalBuyers: number;
    repeatBuyers: number;
    repeatRate: number;
  }>;
}

export class CourseStatsService {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async getCourseOccupancyRate(instructorId?: string): Promise<CourseOccupancyRate[]> {
    const scheduleRepo = this.dataSource.getRepository(CourseSchedule);
    const courseRepo = this.dataSource.getRepository(Course);

    const queryBuilder = scheduleRepo
      .createQueryBuilder('schedule')
      .leftJoin(Course, 'course', 'course.id = schedule.courseId')
      .select([
        'schedule.id as scheduleId',
        'schedule.courseId as courseId',
        'course.title as courseTitle',
        'schedule.enrolledCount as enrolledCount',
        'schedule.maxCapacity as maxCapacity',
      ])
      .where('schedule.maxCapacity > 0');

    if (instructorId) {
      queryBuilder.andWhere('schedule.instructorId = :instructorId', { instructorId });
    }

    const results = await queryBuilder.getRawMany();

    return results.map((r) => ({
      scheduleId: r.scheduleId,
      courseId: r.courseId,
      courseTitle: r.courseTitle,
      enrolledCount: Number(r.enrolledCount) || 0,
      maxCapacity: Number(r.maxCapacity) || 0,
      occupancyRate:
        Number(r.maxCapacity) > 0
          ? Math.round((Number(r.enrolledCount) / Number(r.maxCapacity)) * 10000) / 100
          : 0,
    }));
  }

  async getPopularCourses(limit = 10, instructorId?: string): Promise<PopularCourse[]> {
    const enrollmentRepo = this.dataSource.getRepository(Enrollment);
    const orderItemRepo = this.dataSource.getRepository(
      (await import('../../order/entities/OrderItem')).OrderItem
    );

    const queryBuilder = enrollmentRepo
      .createQueryBuilder('enrollment')
      .leftJoin(CourseSchedule, 'schedule', 'schedule.id = enrollment.courseScheduleId')
      .leftJoin(Course, 'course', 'course.id = schedule.courseId')
      .leftJoin(
        (await import('../../order/entities/OrderItem')).OrderItem,
        'orderItem',
        'orderItem.id = enrollment.orderItemId'
      )
      .leftJoin(Order, 'order', 'order.id = enrollment.orderId')
      .select([
        'course.id as courseId',
        'course.title as courseTitle',
        'COUNT(DISTINCT enrollment.userId) as enrollmentCount',
        'COALESCE(SUM(orderItem.subtotal), 0) as totalRevenue',
      ])
      .where('enrollment.status IN (:...statuses)', {
        statuses: [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED],
      })
      .andWhere('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
      .groupBy('course.id, course.title')
      .orderBy('enrollmentCount', 'DESC')
      .limit(limit);

    if (instructorId) {
      queryBuilder.andWhere('schedule.instructorId = :instructorId', { instructorId });
    }

    const results = await queryBuilder.getRawMany();

    return results.map((r) => ({
      courseId: r.courseId,
      courseTitle: r.courseTitle,
      enrollmentCount: Number(r.enrollmentCount) || 0,
      totalRevenue: Number(r.totalRevenue) || 0,
    }));
  }

  async getCategoryCourseCounts(): Promise<CategoryCourseCount[]> {
    const categoryRepo = this.dataSource.getRepository(CourseCategory);

    const results = await categoryRepo
      .createQueryBuilder('category')
      .leftJoin(Course, 'course', 'course.categoryId = category.id')
      .select([
        'category.id as categoryId',
        'category.name as categoryName',
        'COUNT(course.id) as courseCount',
      ])
      .groupBy('category.id, category.name')
      .orderBy('courseCount', 'DESC')
      .getRawMany();

    return results.map((r) => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      courseCount: Number(r.courseCount) || 0,
    }));
  }

  async getRepurchaseData(instructorId?: string): Promise<RepurchaseData> {
    const enrollmentRepo = this.dataSource.getRepository(Enrollment);
    const orderRepo = this.dataSource.getRepository(Order);

    const validStatuses = [EnrollmentStatus.ENROLLED, EnrollmentStatus.COMPLETED];

    const scheduleJoinCondition = instructorId
      ? 'schedule.instructorId = :instructorId'
      : '1=1';

    const allUserEnrollments = await enrollmentRepo
      .createQueryBuilder('enrollment')
      .leftJoin(CourseSchedule, 'schedule', 'schedule.id = enrollment.courseScheduleId')
      .leftJoin(Order, 'order', 'order.id = enrollment.orderId')
      .select([
        'enrollment.userId as userId',
        'schedule.courseId as courseId',
        'course.categoryId as categoryId',
      ])
      .leftJoin(Course, 'course', 'course.id = schedule.courseId')
      .where('enrollment.status IN (:...statuses)', { statuses: validStatuses })
      .andWhere('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
      .andWhere(scheduleJoinCondition, { instructorId })
      .getRawMany();

    const totalUsers = new Set(allUserEnrollments.map((e) => e.userId)).size;

    const userEnrollmentCount = new Map<string, number>();
    allUserEnrollments.forEach((e) => {
      userEnrollmentCount.set(e.userId, (userEnrollmentCount.get(e.userId) || 0) + 1);
    });

    const repurchaseUsers = Array.from(userEnrollmentCount.values()).filter(
      (count) => count >= 2
    ).length;

    const courseBuyerMap = new Map<string, Set<string>>();
    const categoryBuyerMap = new Map<string, Set<string>>();

    allUserEnrollments.forEach((e) => {
      if (!courseBuyerMap.has(e.courseId)) {
        courseBuyerMap.set(e.courseId, new Set());
      }
      courseBuyerMap.get(e.courseId)!.add(e.userId);

      if (e.categoryId) {
        if (!categoryBuyerMap.has(e.categoryId)) {
          categoryBuyerMap.set(e.categoryId, new Set());
        }
        categoryBuyerMap.get(e.categoryId)!.add(e.userId);
      }
    });

    const courseRepeatMap = new Map<string, number>();
    const categoryRepeatMap = new Map<string, number>();

    for (const [userId, count] of userEnrollmentCount.entries()) {
      if (count >= 2) {
        const userCourses = new Set(
          allUserEnrollments.filter((e) => e.userId === userId).map((e) => e.courseId)
        );
        userCourses.forEach((cid) => {
          courseRepeatMap.set(cid, (courseRepeatMap.get(cid) || 0) + 1);
        });

        const userCategories = new Set(
          allUserEnrollments
            .filter((e) => e.userId === userId && e.categoryId)
            .map((e) => e.categoryId)
        );
        userCategories.forEach((catId) => {
          categoryRepeatMap.set(catId, (categoryRepeatMap.get(catId) || 0) + 1);
        });
      }
    }

    const courseRepo = this.dataSource.getRepository(Course);
    const categoryRepo = this.dataSource.getRepository(CourseCategory);

    const courseIds = Array.from(courseBuyerMap.keys());
    const categoryIds = Array.from(categoryBuyerMap.keys());

    const courses = courseIds.length
      ? await courseRepo.findByIds(courseIds)
      : [];
    const categories = categoryIds.length
      ? await categoryRepo.findByIds(categoryIds)
      : [];

    const byCourse = courses.map((course) => {
      const buyers = courseBuyerMap.get(course.id)?.size || 0;
      const repeaters = courseRepeatMap.get(course.id) || 0;
      return {
        courseId: course.id,
        courseTitle: course.title,
        totalBuyers: buyers,
        repeatBuyers: repeaters,
        repeatRate: buyers > 0 ? Math.round((repeaters / buyers) * 10000) / 100 : 0,
      };
    });

    const byCategory = categories.map((category) => {
      const buyers = categoryBuyerMap.get(category.id)?.size || 0;
      const repeaters = categoryRepeatMap.get(category.id) || 0;
      return {
        categoryId: category.id,
        categoryName: category.name,
        totalBuyers: buyers,
        repeatBuyers: repeaters,
        repeatRate: buyers > 0 ? Math.round((repeaters / buyers) * 10000) / 100 : 0,
      };
    });

    return {
      totalUsers,
      repurchaseUsers,
      repurchaseRate: totalUsers > 0 ? Math.round((repurchaseUsers / totalUsers) * 10000) / 100 : 0,
      byCourse: byCourse.sort((a, b) => b.repeatRate - a.repeatRate),
      byCategory: byCategory.sort((a, b) => b.repeatRate - a.repeatRate),
    };
  }
}
