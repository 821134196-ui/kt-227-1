import { Repository, DataSource } from 'typeorm';
import { ArtworkComment } from '../entities/ArtworkComment';

export class ArtworkCommentRepository extends Repository<ArtworkComment> {
  constructor(dataSource: DataSource) {
    super(ArtworkComment, dataSource.createEntityManager());
  }

  async findByArtworkId(artworkId: string) {
    return this.find({
      where: { artworkId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  async findByUserId(userId: string) {
    return this.find({
      where: { userId },
      relations: ['artwork'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string) {
    return this.findOne({
      where: { id },
      relations: ['user', 'artwork'],
    });
  }
}
