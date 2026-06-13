import { Repository, DataSource } from 'typeorm';
import { Tag } from '../entities/Tag';

export class TagRepository extends Repository<Tag> {
  constructor(dataSource: DataSource) {
    super(Tag, dataSource.createEntityManager());
  }

  async findAllSorted() {
    return this.find({
      order: {
        sort: 'ASC',
        usageCount: 'DESC',
      },
    });
  }

  async findHotTags(limit: number = 10) {
    return this.find({
      order: {
        usageCount: 'DESC',
      },
      take: limit,
    });
  }

  async findByName(name: string) {
    return this.findOne({ where: { name } });
  }

  async existsByName(name: string, excludeId?: string) {
    const where: any = { name };
    if (excludeId) {
      where.id = { $ne: excludeId };
    }
    const count = await this.count({ where });
    return count > 0;
  }

  async incrementUsageCount(id: string, increment: number = 1) {
    await this.increment({ id }, 'usageCount', increment);
  }
}
