import { Repository, DataSource, Between } from 'typeorm';
import { StockLog } from '../entities/StockLog';

export class StockLogRepository extends Repository<StockLog> {
  constructor(dataSource: DataSource) {
    super(StockLog, dataSource.createEntityManager());
  }

  async findWithFilters(query: any) {
    const {
      materialPackageId,
      materialSkuId,
      changeType,
      targetType,
      startDate,
      endDate,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: any = {};

    if (materialPackageId) {
      where.materialPackageId = materialPackageId;
    }
    if (materialSkuId) {
      where.materialSkuId = materialSkuId;
    }
    if (changeType) {
      where.changeType = changeType;
    }
    if (targetType) {
      where.targetType = targetType;
    }
    if (startDate && endDate) {
      where.createdAt = Between(new Date(startDate), new Date(endDate));
    }

    const [items, total] = await this.findAndCount({
      where,
      relations: ['materialPackage', 'materialSku'],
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

  async findByPackageId(materialPackageId: string, limit: number = 50) {
    return this.find({
      where: { materialPackageId },
      relations: ['materialSku'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findBySkuId(materialSkuId: string, limit: number = 50) {
    return this.find({
      where: { materialSkuId },
      relations: ['materialPackage'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async createLog(data: Partial<StockLog>) {
    const log = this.create(data);
    return this.save(log);
  }
}
