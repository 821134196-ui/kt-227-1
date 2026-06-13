import { DataSource } from 'typeorm';
import { CourseRepository } from '../repositories/course.repository';
import { CategoryRepository } from '../repositories/category.repository';
import { Course, CourseStatus } from '../entities/Course';
import { CreateCourseDto } from '../dto/create-course.dto';
import { UpdateCourseDto } from '../dto/update-course.dto';
import { QueryCourseDto } from '../dto/query-course.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export class CourseService {
  private courseRepository: CourseRepository;
  private categoryRepository: CategoryRepository;

  constructor(dataSource: DataSource) {
    this.courseRepository = new CourseRepository(dataSource);
    this.categoryRepository = new CategoryRepository(dataSource);
  }

  async findAll(query: QueryCourseDto) {
    return this.courseRepository.findWithFilters(query);
  }

  async findPublished() {
    return this.courseRepository.findPublished();
  }

  async findOne(id: string) {
    const course = await this.courseRepository.findByIdWithRelations(id);
    if (!course) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程不存在');
    }
    return course;
  }

  async findMyCourses(instructorId: string) {
    return this.courseRepository.findByInstructorId(instructorId);
  }

  async create(dto: CreateCourseDto): Promise<Course> {
    if (dto.title) {
      const exists = await this.courseRepository.existsByTitle(dto.title);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '课程标题已存在');
      }
    }

    if (dto.categoryId) {
      const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
      if (!category) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '分类不存在');
      }
    }

    const course = this.courseRepository.create({
      ...dto,
      status: CourseStatus.DRAFT,
    });
    return this.courseRepository.save(course);
  }

  async update(id: string, dto: UpdateCourseDto): Promise<Course> {
    const course = await this.courseRepository.findOne({ where: { id } });
    if (!course) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程不存在');
    }

    if (dto.title && dto.title !== course.title) {
      const exists = await this.courseRepository.existsByTitle(dto.title);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '课程标题已存在');
      }
    }

    if (dto.categoryId) {
      const category = await this.categoryRepository.findOne({ where: { id: dto.categoryId } });
      if (!category) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '分类不存在');
      }
    }

    Object.assign(course, dto);
    return this.courseRepository.save(course);
  }

  async remove(id: string): Promise<boolean> {
    const course = await this.courseRepository.findOne({ where: { id } });
    if (!course) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程不存在');
    }
    const result = await this.courseRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async publish(id: string): Promise<Course> {
    const course = await this.courseRepository.findOne({ where: { id } });
    if (!course) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程不存在');
    }
    if (course.status === CourseStatus.PUBLISHED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '课程已发布');
    }
    course.status = CourseStatus.PUBLISHED;
    return this.courseRepository.save(course);
  }

  async archive(id: string): Promise<Course> {
    const course = await this.courseRepository.findOne({ where: { id } });
    if (!course) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程不存在');
    }
    if (course.status === CourseStatus.ARCHIVED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '课程已归档');
    }
    course.status = CourseStatus.ARCHIVED;
    return this.courseRepository.save(course);
  }
}
