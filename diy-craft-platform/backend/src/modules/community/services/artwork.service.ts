import { DataSource } from 'typeorm';
import { ArtworkRepository } from '../repositories/artwork.repository';
import { ArtworkLikeRepository } from '../repositories/artwork-like.repository';
import { Artwork, ArtworkStatus } from '../entities/Artwork';
import { CreateArtworkDto } from '../dto/create-artwork.dto';
import { UpdateArtworkDto } from '../dto/update-artwork.dto';
import { QueryArtworkDto } from '../dto/query-artwork.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { InstructorRepository } from '../../user/repositories/instructor.repository';
import { CourseRepository } from '../../course/repositories/course.repository';
import { UserRole } from '../../user/entities/User';

export class ArtworkService {
  private artworkRepository: ArtworkRepository;
  private artworkLikeRepository: ArtworkLikeRepository;
  private instructorRepository: InstructorRepository;
  private courseRepository: CourseRepository;

  constructor(dataSource: DataSource) {
    this.artworkRepository = new ArtworkRepository(dataSource);
    this.artworkLikeRepository = new ArtworkLikeRepository(dataSource);
    this.instructorRepository = new InstructorRepository(dataSource);
    this.courseRepository = new CourseRepository(dataSource);
  }

  async findAll(query: QueryArtworkDto) {
    return this.artworkRepository.findWithFilters(query);
  }

  async findOne(id: string) {
    const artwork = await this.artworkRepository.findByIdWithRelations(id);
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }
    return artwork;
  }

  async findMyArtworks(userId: string) {
    return this.artworkRepository.findByUserId(userId);
  }

  async findByCourse(courseId: string) {
    return this.artworkRepository.findByCourseId(courseId);
  }

  async findPending() {
    return this.artworkRepository.findPending();
  }

  async create(userId: string, dto: CreateArtworkDto): Promise<Artwork> {
    const course = await this.courseRepository.findOne({ where: { id: dto.courseId } });
    if (!course) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '课程不存在');
    }

    const artwork = this.artworkRepository.create({
      ...dto,
      userId,
      status: ArtworkStatus.PENDING,
      likesCount: 0,
      commentsCount: 0,
    });
    return this.artworkRepository.save(artwork);
  }

  async update(id: string, userId: string, userRole: string, dto: UpdateArtworkDto): Promise<Artwork> {
    const artwork = await this.artworkRepository.findOne({ where: { id } });
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }

    if (artwork.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权修改此作品');
    }

    Object.assign(artwork, dto);
    return this.artworkRepository.save(artwork);
  }

  async remove(id: string, userId: string, userRole: string): Promise<boolean> {
    const artwork = await this.artworkRepository.findOne({ where: { id } });
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }

    if (artwork.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权删除此作品');
    }

    const result = await this.artworkRepository.delete(id);
    return result.affected !== null && result.affected !== undefined && result.affected > 0;
  }

  async approve(id: string, userId: string, userRole: string): Promise<Artwork> {
    if (userRole !== UserRole.LECTURER && userRole !== UserRole.ADMIN) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权审核作品');
    }

    const artwork = await this.artworkRepository.findOne({ where: { id } });
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }

    if (artwork.status === ArtworkStatus.APPROVED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '作品已通过审核');
    }

    if (userRole === UserRole.LECTURER) {
      const instructor = await this.instructorRepository.findByUserId(userId);
      if (!instructor) {
        throw new BusinessException(ErrorCode.FORBIDDEN, '无权审核作品');
      }
      const course = await this.courseRepository.findOne({ where: { id: artwork.courseId } });
      if (!course || (course as any).instructorId !== instructor.id) {
        throw new BusinessException(ErrorCode.FORBIDDEN, '只能审核自己课程的作品');
      }
    }

    artwork.status = ArtworkStatus.APPROVED;
    return this.artworkRepository.save(artwork);
  }

  async reject(id: string, userId: string, userRole: string): Promise<Artwork> {
    if (userRole !== UserRole.LECTURER && userRole !== UserRole.ADMIN) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权审核作品');
    }

    const artwork = await this.artworkRepository.findOne({ where: { id } });
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }

    if (artwork.status === ArtworkStatus.REJECTED) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '作品已被拒绝');
    }

    if (userRole === UserRole.LECTURER) {
      const instructor = await this.instructorRepository.findByUserId(userId);
      if (!instructor) {
        throw new BusinessException(ErrorCode.FORBIDDEN, '无权审核作品');
      }
      const course = await this.courseRepository.findOne({ where: { id: artwork.courseId } });
      if (!course || (course as any).instructorId !== instructor.id) {
        throw new BusinessException(ErrorCode.FORBIDDEN, '只能审核自己课程的作品');
      }
    }

    artwork.status = ArtworkStatus.REJECTED;
    return this.artworkRepository.save(artwork);
  }

  async like(id: string, userId: string): Promise<{ liked: boolean; likesCount: number }> {
    const artwork = await this.artworkRepository.findOne({ where: { id } });
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }

    const existingLike = await this.artworkLikeRepository.findByArtworkAndUser(id, userId);
    if (existingLike) {
      await this.artworkLikeRepository.remove(existingLike);
      await this.artworkRepository.incrementLikesCount(id, -1);
      const updated = await this.artworkRepository.findOne({ where: { id } });
      return { liked: false, likesCount: updated ? updated.likesCount : artwork.likesCount - 1 };
    }

    const like = this.artworkLikeRepository.create({ artworkId: id, userId });
    await this.artworkLikeRepository.save(like);
    await this.artworkRepository.incrementLikesCount(id, 1);
    const updated = await this.artworkRepository.findOne({ where: { id } });
    return { liked: true, likesCount: updated ? updated.likesCount : artwork.likesCount + 1 };
  }

  async checkLiked(id: string, userId: string): Promise<boolean> {
    return this.artworkLikeRepository.existsByArtworkAndUser(id, userId);
  }
}
