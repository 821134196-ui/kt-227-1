import { Repository, DataSource, ILike } from 'typeorm';
import { MaterialItem } from '../entities/MaterialItem';

export class MaterialItemRepository extends Repository<MaterialItem> {
  constructor(dataSource: DataSource) {
    super(MaterialItem, dataSource.createEntityManager());
  }

  async findWithFilters(query: any) {
    const {
      materialPackageId,
      keyword,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: any = {};

    if (materialPackageId) {
      where.materialPackageId = materialPackageId;
    }
    if (keyword) {
      where.name = ILike(`%${keyword}%`);
    }

    const [items, total] = await this.findAndCount({
      where,
      relations: ['materialPackage'],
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

  async findByPackageId(materialPackageId: string) {
    return this.find({
      where: { materialPackageId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string) {
    return this.findOne({
      where: { id },
      relations: ['materialPackage'],
    });
  }

  async existsByName(name: string, excludeId?: string) {
    const where: any = { name };
    if (excludeId) {
      where.id = { $ne: excludeId } as any;
    }
    const count = await this.count({ where });
    return count > 0;
  }
}
