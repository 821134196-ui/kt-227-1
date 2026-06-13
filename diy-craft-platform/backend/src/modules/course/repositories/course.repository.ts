import { Repository, DataSource, Between, ILike } from 'typeorm';
import { Course, CourseStatus } from '../entities/Course';

export class CourseRepository extends Repository<Course> {
  constructor(dataSource: DataSource) {
    super(Course, dataSource.createEntityManager());
  }

  async findWithFilters(query: any, instructorId?: string) {
    const {
      categoryId,
      difficulty,
      status,
      minPrice,
      maxPrice,
      keyword,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: any = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (difficulty) {
      where.difficulty = difficulty;
    }
    if (status) {
      where.status = status;
    }
    if (instructorId) {
      where.instructorId = instructorId;
    }
    if (minPrice !== undefined && maxPrice !== undefined) {
      where.price = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      where.price = Between(minPrice, Number.MAX_SAFE_INTEGER);
    } else if (maxPrice !== undefined) {
      where.price = Between(0, maxPrice);
    }
    if (keyword) {
      where.title = ILike(`%${keyword}%`);
    }

    const [items, total] = await this.findAndCount({
      where,
      relations: ['category', 'instructor', 'schedules'],
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: {
        [sortBy]: sortOrder,
      },
    });

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findByIdWithRelations(id: string) {
    return this.findOne({
      where: { id },
      relations: ['category', 'instructor', 'schedules', 'schedules.classroom'],
    });
  }

  async findPublished() {
    return this.find({
      where: { status: CourseStatus.PUBLISHED },
      relations: ['category', 'instructor'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByInstructorId(instructorId: string) {
    return this.find({
      where: { instructorId },
      relations: ['category', 'schedules'],
      order: { createdAt: 'DESC' },
    });
  }

  async existsByTitle(title: string) {
    const count = await this.count({ where: { title } });
    return count > 0;
  }
}
