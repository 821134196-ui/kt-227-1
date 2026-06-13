import { Repository, DataSource, ILike } from 'typeorm';
import { MaterialSKU, MaterialSKUStatus } from '../entities/MaterialSKU';

export class MaterialSkuRepository extends Repository<MaterialSKU> {
  constructor(dataSource: DataSource) {
    super(MaterialSKU, dataSource.createEntityManager());
  }

  async findWithFilters(query: any) {
    const {
      materialPackageId,
      materialItemId,
      status,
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
    if (materialItemId) {
      where.materialItemId = materialItemId;
    }
    if (status) {
      where.status = status;
    }
    if (keyword) {
      where.name = ILike(`%${keyword}%`);
    }

    const [items, total] = await this.findAndCount({
      where,
      relations: ['materialPackage', 'materialItem'],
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
      relations: ['materialPackage', 'materialItem', 'stockLogs'],
    });
  }

  async findByPackageId(materialPackageId: string) {
    return this.find({
      where: { materialPackageId, status: MaterialSKUStatus.ACTIVE },
      order: { createdAt: 'DESC' },
    });
  }

  async findDefaultByPackageId(materialPackageId: string) {
    return this.findOne({
      where: { materialPackageId, isDefault: true, status: MaterialSKUStatus.ACTIVE },
    });
  }

  async existsBySkuCode(skuCode: string, excludeId?: string) {
    const where: any = { skuCode };
    if (excludeId) {
      where.id = { $ne: excludeId } as any;
    }
    const count = await this.count({ where });
    return count > 0;
  }

  async sumStockByPackageId(materialPackageId: string): Promise<number> {
    const result = await this.createQueryBuilder('sku')
      .select('COALESCE(SUM(sku.stock), 0)', 'total')
      .where('sku.material_package_id = :materialPackageId', { materialPackageId })
      .andWhere('sku.status = :status', { status: MaterialSKUStatus.ACTIVE })
      .getRawOne();
    return parseInt(result.total, 10) || 0;
  }

  async updateStock(id: string, stock: number) {
    return this.update(id, { stock });
  }
}
