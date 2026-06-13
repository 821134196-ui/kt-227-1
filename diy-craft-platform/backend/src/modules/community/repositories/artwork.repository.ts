import { Repository, DataSource, ILike } from 'typeorm';
import { Artwork, ArtworkStatus } from '../entities/Artwork';

export class ArtworkRepository extends Repository<Artwork> {
  constructor(dataSource: DataSource) {
    super(Artwork, dataSource.createEntityManager());
  }

  async findWithFilters(query: any) {
    const {
      userId,
      courseId,
      courseScheduleId,
      status,
      isPublic,
      keyword,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: any = {};

    if (userId) {
      where.userId = userId;
    }
    if (courseId) {
      where.courseId = courseId;
    }
    if (courseScheduleId) {
      where.courseScheduleId = courseScheduleId;
    }
    if (status) {
      where.status = status;
    }
    if (isPublic !== undefined) {
      where.isPublic = isPublic;
    }
    if (keyword) {
      where.title = ILike(`%${keyword}%`);
    }

    const [items, total] = await this.findAndCount({
      where,
      relations: ['user', 'course', 'courseSchedule'],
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
      relations: ['user', 'course', 'courseSchedule', 'comments', 'likes'],
    });
  }

  async findByUserId(userId: string) {
    return this.find({
      where: { userId },
      relations: ['course'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByCourseId(courseId: string) {
    return this.find({
      where: { courseId, status: ArtworkStatus.APPROVED, isPublic: true },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findPending() {
    return this.find({
      where: { status: ArtworkStatus.PENDING },
      relations: ['user', 'course'],
      order: { createdAt: 'DESC' },
    });
  }

  async incrementLikesCount(id: string, increment: number = 1) {
    await this.increment({ id }, 'likesCount', increment);
  }

  async incrementCommentsCount(id: string, increment: number = 1) {
    await this.increment({ id }, 'commentsCount', increment);
  }
}
