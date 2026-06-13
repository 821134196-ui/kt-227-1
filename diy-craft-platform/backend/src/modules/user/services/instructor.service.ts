import { DataSource, Brackets } from 'typeorm';
import { Instructor } from '../entities/Instructor';
import { InstructorReview } from '../entities/InstructorReview';
import { Course } from '../../course/entities/Course';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import {
  InstructorRepository,
  CreateInstructorDto,
  UpdateInstructorDto,
} from '../repositories/instructor.repository';
import {
  InstructorReviewRepository,
  CreateInstructorReviewDto,
  UpdateInstructorReviewDto,
} from '../repositories/instructor-review.repository';
import { QueryInstructorDto } from '../dto/query-instructor.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export interface PaginatedInstructors {
  instructors: Instructor[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginatedReviews {
  reviews: InstructorReview[];
  total: number;
  page: number;
  pageSize: number;
}

export interface InstructorHomepage {
  instructor: Instructor;
  courseStats: CourseStats;
}

export interface CourseStats {
  totalCourses: number;
  totalSchedules: number;
  upcomingSchedules: number;
  completedSchedules: number;
}

export class InstructorService {
  private instructorRepository: InstructorRepository;
  private instructorReviewRepository: InstructorReviewRepository;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.instructorRepository = new InstructorRepository(dataSource);
    this.instructorReviewRepository = new InstructorReviewRepository(dataSource);
    this.dataSource = dataSource;
  }

  async findAll(
    page = 1,
    pageSize = 10,
    queryDto?: QueryInstructorDto
  ): Promise<PaginatedInstructors> {
    const queryBuilder = this.instructorRepository
      .createQueryBuilder('instructor')
      .leftJoinAndSelect('instructor.user', 'user');

    if (queryDto?.keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('instructor.name LIKE :keyword', { keyword: `%${queryDto.keyword}%` }).orWhere(
            'instructor.title LIKE :keyword',
            { keyword: `%${queryDto.keyword}%` }
          );
        })
      );
    }

    if (queryDto?.specialty) {
      queryBuilder.andWhere('instructor.specialties LIKE :specialty', {
        specialty: `%${queryDto.specialty}%`,
      });
    }

    if (queryDto?.minRating) {
      queryBuilder.andWhere('instructor.rating >= :minRating', {
        minRating: parseFloat(queryDto.minRating),
      });
    }

    const sortBy = queryDto?.sortBy || 'rating';
    const sortOrder = queryDto?.sortOrder || 'DESC';
    queryBuilder.orderBy(`instructor.${sortBy}`, sortOrder as 'ASC' | 'DESC');

    queryBuilder.skip((page - 1) * pageSize).take(pageSize);

    const [instructors, total] = await queryBuilder.getManyAndCount();
    return { instructors, total, page, pageSize };
  }

  async findById(id: string): Promise<Instructor | null> {
    return this.instructorRepository.findByIdWithUser(id);
  }

  async findByUserId(userId: string): Promise<Instructor | null> {
    return this.instructorRepository.findByUserIdWithUser(userId);
  }

  async getInstructorHomepage(id: string): Promise<InstructorHomepage> {
    const instructor = await this.instructorRepository.findByIdWithUser(id);
    if (!instructor) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '讲师不存在');
    }
    const courseStats = await this.getCourseStats(id);
    return { instructor, courseStats };
  }

  async getCourseStats(instructorId: string): Promise<CourseStats> {
    const courseRepository = this.dataSource.getRepository(Course);
    const scheduleRepository = this.dataSource.getRepository(CourseSchedule);
    const now = new Date();

    const totalCourses = await courseRepository.count({
      where: { instructor: { id: instructorId } as any },
    });

    const totalSchedules = await scheduleRepository.count({
      where: { instructorId },
    });

    const upcomingSchedules = await scheduleRepository
      .createQueryBuilder('schedule')
      .where('schedule.instructorId = :instructorId', { instructorId })
      .andWhere('schedule.startTime > :now', { now })
      .andWhere('schedule.status != :cancelled', { cancelled: 'CANCELLED' })
      .getCount();

    const completedSchedules = await scheduleRepository.count({
      where: { instructorId, status: 'COMPLETED' as any },
    });

    return {
      totalCourses,
      totalSchedules,
      upcomingSchedules,
      completedSchedules,
    };
  }

  async createInstructor(dto: CreateInstructorDto): Promise<Instructor> {
    const exists = await this.instructorRepository.existsByUserId(dto.userId);
    if (exists) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '该用户已经是讲师');
    }
    return this.instructorRepository.createInstructor(dto);
  }

  async updateInstructor(id: string, dto: UpdateInstructorDto): Promise<Instructor | null> {
    return this.instructorRepository.updateInstructor(id, dto);
  }

  async deleteInstructor(id: string): Promise<boolean> {
    return this.instructorRepository.deleteInstructor(id);
  }

  async getInstructorReviews(
    instructorId: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedReviews> {
    const instructor = await this.instructorRepository.findOne({ where: { id: instructorId } });
    if (!instructor) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '讲师不存在');
    }
    const { reviews, total } = await this.instructorReviewRepository.findByInstructorId(
      instructorId,
      page,
      pageSize
    );
    return { reviews, total, page, pageSize };
  }

  async createReview(
    userId: string,
    dto: CreateInstructorReviewDto
  ): Promise<InstructorReview> {
    const instructor = await this.instructorRepository.findOne({
      where: { id: dto.instructorId },
    });
    if (!instructor) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '讲师不存在');
    }

    const existingReview = await this.instructorReviewRepository.findByInstructorIdAndUserId(
      dto.instructorId,
      userId
    );
    if (existingReview) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '您已经评价过该讲师');
    }

    const review = await this.instructorReviewRepository.createReview({
      ...dto,
      userId,
    });

    await this.updateInstructorRating(dto.instructorId);

    return review;
  }

  async updateReview(
    id: string,
    userId: string,
    dto: UpdateInstructorReviewDto
  ): Promise<InstructorReview | null> {
    const review = await this.instructorReviewRepository.findOne({ where: { id } });
    if (!review) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '评价不存在');
    }
    if (review.userId !== userId) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权修改他人评价');
    }

    const updatedReview = await this.instructorReviewRepository.updateReview(id, dto);
    if (updatedReview) {
      await this.updateInstructorRating(review.instructorId);
    }
    return updatedReview;
  }

  async deleteReview(id: string, userId: string): Promise<boolean> {
    const review = await this.instructorReviewRepository.findOne({ where: { id } });
    if (!review) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '评价不存在');
    }
    if (review.userId !== userId) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权删除他人评价');
    }

    const result = await this.instructorReviewRepository.deleteReview(id);
    if (result) {
      await this.updateInstructorRating(review.instructorId);
    }
    return result;
  }

  private async updateInstructorRating(instructorId: string): Promise<void> {
    const { avgRating, totalReviews } = await this.instructorReviewRepository.getAverageRating(
      instructorId
    );
    await this.instructorRepository.updateRating(instructorId, avgRating, totalReviews);
  }
}
