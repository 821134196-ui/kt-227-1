import { Repository, DataSource } from 'typeorm';
import { InstructorReview } from '../entities/InstructorReview';

export interface CreateInstructorReviewDto {
  instructorId: string;
  userId: string;
  rating: number;
  comment?: string;
}

export interface UpdateInstructorReviewDto {
  rating?: number;
  comment?: string;
}

export class InstructorReviewRepository extends Repository<InstructorReview> {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    super(InstructorReview, dataSource.createEntityManager());
    this.dataSource = dataSource;
  }

  async findByInstructorId(
    instructorId: string,
    page = 1,
    pageSize = 10
  ): Promise<{ reviews: InstructorReview[]; total: number }> {
    const [reviews, total] = await this.findAndCount({
      where: { instructorId },
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
    return { reviews, total };
  }

  async findByUserId(userId: string, page = 1, pageSize = 10): Promise<{ reviews: InstructorReview[]; total: number }> {
    const [reviews, total] = await this.findAndCount({
      where: { userId },
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['instructor'],
      order: { createdAt: 'DESC' },
    });
    return { reviews, total };
  }

  async findByInstructorIdAndUserId(instructorId: string, userId: string): Promise<InstructorReview | null> {
    return this.findOne({
      where: { instructorId, userId },
    });
  }

  async findByIdWithRelations(id: string): Promise<InstructorReview | null> {
    return this.findOne({
      where: { id },
      relations: ['instructor', 'user'],
    });
  }

  async getAverageRating(instructorId: string): Promise<{ avgRating: number; totalReviews: number }> {
    const result = await this.createQueryBuilder('review')
      .select('AVG(review.rating)', 'avgRating')
      .addSelect('COUNT(review.id)', 'totalReviews')
      .where('review.instructorId = :instructorId', { instructorId })
      .getRawOne();

    return {
      avgRating: parseFloat(result.avgRating) || 0,
      totalReviews: parseInt(result.totalReviews, 10) || 0,
    };
  }

  async createReview(dto: CreateInstructorReviewDto): Promise<InstructorReview> {
    const review = new InstructorReview();
    review.instructorId = dto.instructorId;
    review.userId = dto.userId;
    review.rating = dto.rating;
    review.comment = dto.comment;
    return this.save(review);
  }

  async updateReview(id: string, dto: UpdateInstructorReviewDto): Promise<InstructorReview | null> {
    const review = await this.findOne({ where: { id } });
    if (!review) {
      return null;
    }
    if (dto.rating !== undefined) {
      review.rating = dto.rating;
    }
    if (dto.comment !== undefined) {
      review.comment = dto.comment;
    }
    return this.save(review);
  }

  async deleteReview(id: string): Promise<boolean> {
    const result = await this.delete(id);
    return result.affected ? result.affected > 0 : false;
  }
}
