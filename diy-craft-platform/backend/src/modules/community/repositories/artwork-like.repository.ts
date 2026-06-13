import { Repository, DataSource } from 'typeorm';
import { ArtworkLike } from '../entities/ArtworkLike';

export class ArtworkLikeRepository extends Repository<ArtworkLike> {
  constructor(dataSource: DataSource) {
    super(ArtworkLike, dataSource.createEntityManager());
  }

  async findByArtworkAndUser(artworkId: string, userId: string) {
    return this.findOne({
      where: { artworkId, userId },
    });
  }

  async findByArtworkId(artworkId: string) {
    return this.find({
      where: { artworkId },
      relations: ['user'],
    });
  }

  async countByArtworkId(artworkId: string) {
    return this.count({ where: { artworkId } });
  }

  async existsByArtworkAndUser(artworkId: string, userId: string) {
    const count = await this.count({ where: { artworkId, userId } });
    return count > 0;
  }
}
