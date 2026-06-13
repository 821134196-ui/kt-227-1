import { DataSource } from 'typeorm';
import { CourseScheduleRepository } from '../repositories/course-schedule.repository';
import { CourseRepository } from '../repositories/course.repository';
import { ClassroomRepository } from '../repositories/classroom.repository';
import { CourseSchedule, ScheduleStatus } from '../entities/CourseSchedule';
import { CreateScheduleDto } from '../dto/create-schedule.dto';
import { UpdateScheduleDto } from '../dto/update-schedule.dto';
import { QueryScheduleDto } from '../dto/query-schedule.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export class CourseScheduleService {
  private scheduleRepository: CourseScheduleRepository;
  private courseRepository: CourseRepository;
  private classroomRepository: ClassroomRepository;

  constructor(dataSource: DataSource) {
    this.scheduleRepository = new CourseScheduleRepository(dataSource);
    this.courseRepository = new CourseRepository(dataSource);
    this.classroomRepository = new ClassroomRepository(dataSource);
  }

  async findAll(query: QueryScheduleDto) {
    return this.scheduleRepository.findWithFilters(query);
  }

  async findOne(id: string) {
    const schedule = await this.scheduleRepository.findByIdWithRelations(id);
    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }
    return schedule;
  }

  async findByCourseId(courseId: string) {
    return this.scheduleRepository.findByCourseId(courseId);
  }

  async findMySchedules(instructorId: string) {
    return this.scheduleRepository.findByInstructorId(instructorId);
  }

  async getCalendar(query: QueryScheduleDto) {
    const { startDate, endDate, courseId, classroomId } = query;
    const defaultStart = new Date();
    defaultStart.setDate(defaultStart.getDate() - 7);
    const defaultEnd = new Date();
    defaultEnd.setDate(defaultEnd.getDate() + 30);
    return this.scheduleRepository.findCalendar(
      startDate || defaultStart.toISOString(),
      endDate || defaultEnd.toISOString(),
      courseId,
      classroomId
    );
  }

  async checkAvailability(id: string) {
    const availability = await this.scheduleRepository.checkAvailability(id);
    if (!availability) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }
    return availability;
  }

  async create(dto: CreateScheduleDto): Promise<CourseSchedule> {
    const course = await this.courseRepository.findOne({ where: { id: dto.courseId } });
    if (!course) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '课程不存在');
    }

    const classroom = await this.classroomRepository.findOne({ where: { id: dto.classroomId } });
    if (!classroom) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '教室不存在');
    }

    if (dto.maxCapacity > classroom.capacity) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '排期容量超过教室容量');
    }

    const hasOverlap = await this.scheduleRepository.hasOverlap(
      dto.classroomId,
      dto.startTime,
      dto.endTime
    );
    if (hasOverlap) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该教室在此时间段已有排期');
    }

    const schedule = this.scheduleRepository.create({
      ...dto,
      enrolledCount: 0,
      status: ScheduleStatus.PENDING,
    });
    return this.scheduleRepository.save(schedule);
  }

  async update(id: string, dto: UpdateScheduleDto): Promise<CourseSchedule> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }

    if (dto.courseId) {
      const course = await this.courseRepository.findOne({ where: { id: dto.courseId } });
      if (!course) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '课程不存在');
      }
    }

    if (dto.classroomId || dto.startTime || dto.endTime) {
      const classroomId = dto.classroomId || schedule.classroomId;
      const startTime = dto.startTime || schedule.startTime;
      const endTime = dto.endTime || schedule.endTime;

      const classroom = await this.classroomRepository.findOne({ where: { id: classroomId } });
      if (!classroom) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '教室不存在');
      }

      const hasOverlap = await this.scheduleRepository.hasOverlap(
        classroomId,
        startTime,
        endTime,
        id
      );
      if (hasOverlap) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '该教室在此时间段已有排期');
      }
    }

    if (dto.maxCapacity) {
      const classroomId = dto.classroomId || schedule.classroomId;
      const classroom = await this.classroomRepository.findOne({ where: { id: classroomId } });
      if (classroom && dto.maxCapacity > classroom.capacity) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '排期容量超过教室容量');
      }
      if (dto.maxCapacity < schedule.enrolledCount) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '排期容量不能小于已报名人数');
      }
    }

    Object.assign(schedule, dto);
    return this.scheduleRepository.save(schedule);
  }

  async remove(id: string): Promise<boolean> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }
    if (schedule.enrolledCount > 0) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该排期已有学员报名，无法删除');
    }
    const result = await this.scheduleRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async cancel(id: string): Promise<CourseSchedule> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }
    if (schedule.status === ScheduleStatus.CANCELLED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '排期已取消');
    }
    if (schedule.status === ScheduleStatus.COMPLETED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '已完成的排期无法取消');
    }
    schedule.status = ScheduleStatus.CANCELLED;
    return this.scheduleRepository.save(schedule);
  }

  async incrementEnrollment(id: string, count: number = 1): Promise<boolean> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }
    if (schedule.status !== ScheduleStatus.CONFIRMED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '排期未确认，无法报名');
    }
    if (schedule.enrolledCount + count > schedule.maxCapacity) {
      throw new BusinessException(ErrorCode.INSUFFICIENT_QUOTA, '排期名额不足');
    }
    const success = await this.scheduleRepository.incrementEnrolledCount(id, count);
    if (!success) {
      throw new BusinessException(ErrorCode.INSUFFICIENT_QUOTA, '排期名额不足');
    }
    return true;
  }

  async decrementEnrollment(id: string, count: number = 1): Promise<boolean> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '排期不存在');
    }
    if (schedule.enrolledCount - count < 0) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '已报名人数不足');
    }
    const success = await this.scheduleRepository.decrementEnrolledCount(id, count);
    if (!success) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '已报名人数不足');
    }
    return true;
  }
}
