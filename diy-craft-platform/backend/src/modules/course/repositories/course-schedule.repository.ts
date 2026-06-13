import { Repository, DataSource, Between } from 'typeorm';
import { CourseSchedule, ScheduleStatus } from '../entities/CourseSchedule';

export class CourseScheduleRepository extends Repository<CourseSchedule> {
  constructor(dataSource: DataSource) {
    super(CourseSchedule, dataSource.createEntityManager());
  }

  async findWithFilters(query: any) {
    const { courseId, classroomId, instructorId, startDate, endDate, status } = query;
    const where: any = {};

    if (courseId) {
      where.courseId = courseId;
    }
    if (classroomId) {
      where.classroomId = classroomId;
    }
    if (instructorId) {
      where.instructorId = instructorId;
    }
    if (status) {
      where.status = status;
    }
    if (startDate && endDate) {
      where.startTime = Between(new Date(startDate), new Date(endDate));
    } else if (startDate) {
      where.startTime = Between(new Date(startDate), new Date('9999-12-31'));
    } else if (endDate) {
      where.startTime = Between(new Date('0000-01-01'), new Date(endDate));
    }

    return this.find({
      where,
      relations: ['course', 'classroom', 'course.instructor'],
      order: {
        startTime: 'ASC',
      },
    });
  }

  async findByDateRange(startDate: string, endDate: string, courseId?: string) {
    const where: any = {
      startTime: Between(new Date(startDate), new Date(endDate)),
    };
    if (courseId) {
      where.courseId = courseId;
    }
    return this.find({
      where,
      relations: ['course', 'classroom'],
      order: {
        startTime: 'ASC',
      },
    });
  }

  async findCalendar(startDate: string, endDate: string, courseId?: string, classroomId?: string) {
    const where: any = {};
    if (startDate && endDate) {
      where.startTime = Between(new Date(startDate), new Date(endDate));
    }
    if (courseId) {
      where.courseId = courseId;
    }
    if (classroomId) {
      where.classroomId = classroomId;
    }

    const schedules = await this.find({
      where,
      relations: ['course', 'classroom'],
      order: {
        startTime: 'ASC',
      },
    });

    const calendar: Record<string, CourseSchedule[]> = {};
    schedules.forEach((schedule) => {
      const dateKey = schedule.startTime.toISOString().split('T')[0];
      if (!calendar[dateKey]) {
        calendar[dateKey] = [];
      }
      calendar[dateKey].push(schedule);
    });

    return calendar;
  }

  async findByIdWithRelations(id: string) {
    return this.findOne({
      where: { id },
      relations: ['course', 'classroom', 'course.instructor'],
    });
  }

  async findByCourseId(courseId: string) {
    return this.find({
      where: { courseId },
      relations: ['classroom'],
      order: {
        startTime: 'ASC',
      },
    });
  }

  async incrementEnrolledCount(id: string, increment: number = 1) {
    const result = await this.createQueryBuilder()
      .update(CourseSchedule)
      .set({ enrolledCount: () => `enrolled_count + ${increment}` })
      .where('id = :id', { id })
      .andWhere('enrolled_count + :increment <= max_capacity', { increment })
      .execute();
    return result.affected !== undefined && result.affected > 0;
  }

  async decrementEnrolledCount(id: string, decrement: number = 1) {
    const result = await this.createQueryBuilder()
      .update(CourseSchedule)
      .set({ enrolledCount: () => `enrolled_count - ${decrement}` })
      .where('id = :id', { id })
      .andWhere('enrolled_count - :decrement >= 0', { decrement })
      .execute();
    return result.affected !== undefined && result.affected > 0;
  }

  async checkAvailability(id: string) {
    const schedule = await this.findOne({
      where: { id },
      select: ['id', 'maxCapacity', 'enrolledCount', 'status'],
    });
    if (!schedule) {
      return { available: false, remaining: 0, capacity: 0, enrolledCount: 0 };
    }
    const remaining = schedule.maxCapacity - schedule.enrolledCount;
    const available = remaining > 0 && schedule.status === ScheduleStatus.CONFIRMED;
    return {
      available,
      remaining,
      capacity: schedule.maxCapacity,
      enrolledCount: schedule.enrolledCount,
    };
  }

  async hasOverlap(
    classroomId: string,
    startTime: Date | string,
    endTime: Date | string,
    excludeId?: string
  ) {
    const queryBuilder = this.createQueryBuilder('schedule')
      .where('schedule.classroomId = :classroomId', { classroomId })
      .andWhere('schedule.startTime < :endTime', { endTime })
      .andWhere('schedule.endTime > :startTime', { startTime })
      .andWhere('schedule.status != :status', { status: ScheduleStatus.CANCELLED });

    if (excludeId) {
      queryBuilder.andWhere('schedule.id != :excludeId', { excludeId });
    }

    const count = await queryBuilder.getCount();
    return count > 0;
  }

  async findByInstructorId(instructorId: string) {
    return this.find({
      where: {
        instructorId,
      },
      relations: ['course', 'classroom'],
      order: {
        startTime: 'ASC',
      },
    });
  }
}
