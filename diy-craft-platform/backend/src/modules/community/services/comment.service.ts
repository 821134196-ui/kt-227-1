import { DataSource } from 'typeorm';
import { ArtworkCommentRepository } from '../repositories/artwork-comment.repository';
import { ArtworkRepository } from '../repositories/artwork.repository';
import { ArtworkComment } from '../entities/ArtworkComment';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { UserRole } from '../../user/entities/User';
import { InstructorRepository } from '../../user/repositories/instructor.repository';
import { CourseRepository } from '../../course/repositories/course.repository';

export class CommentService {
  private artworkCommentRepository: ArtworkCommentRepository;
  private artworkRepository: ArtworkRepository;
  private instructorRepository: InstructorRepository;
  private courseRepository: CourseRepository;

  constructor(dataSource: DataSource) {
    this.artworkCommentRepository = new ArtworkCommentRepository(dataSource);
    this.artworkRepository = new ArtworkRepository(dataSource);
    this.instructorRepository = new InstructorRepository(dataSource);
    this.courseRepository = new CourseRepository(dataSource);
  }

  async findByArtwork(artworkId: string) {
    return this.artworkCommentRepository.findByArtworkId(artworkId);
  }

  async findMyComments(userId: string) {
    return this.artworkCommentRepository.findByUserId(userId);
  }

  async create(userId: string, userRole: string, dto: CreateCommentDto): Promise<ArtworkComment> {
    const artwork = await this.artworkRepository.findOne({ where: { id: dto.artworkId } });
    if (!artwork) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '作品不存在');
    }

    if (dto.parentId) {
      const parentComment = await this.artworkCommentRepository.findOne({ where: { id: dto.parentId } });
      if (!parentComment) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '父评论不存在');
      }
      if (parentComment.artworkId !== dto.artworkId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '父评论不属于该作品');
      }
    }

    if (userRole === UserRole.LECTURER) {
      const instructor = await this.instructorRepository.findByUserId(userId);
      if (instructor) {
        const course = await this.courseRepository.findOne({ where: { id: artwork.courseId } });
        if (course && (course as any).instructorId === instructor.id) {
          // 讲师点评自己课程的学员作品，这是允许的
        }
      }
    }

    const comment = this.artworkCommentRepository.create({
      ...dto,
      userId,
    });

    const savedComment = await this.artworkCommentRepository.save(comment);
    await this.artworkRepository.incrementCommentsCount(dto.artworkId, 1);

    return savedComment;
  }

  async remove(id: string, userId: string, userRole: string): Promise<boolean> {
    const comment = await this.artworkCommentRepository.findByIdWithRelations(id);
    if (!comment) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '评论不存在');
    }

    if (comment.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new BusinessException(ErrorCode.FORBIDDEN, '无权删除此评论');
    }

    const artworkId = comment.artworkId;
    const result = await this.artworkCommentRepository.delete(id);
    const success = result.affected !== null && result.affected !== undefined && result.affected > 0;

    if (success) {
      await this.artworkRepository.incrementCommentsCount(artworkId, -1);
    }

    return success;
  }
}
