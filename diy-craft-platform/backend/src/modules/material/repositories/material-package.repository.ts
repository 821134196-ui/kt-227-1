import { Repository, DataSource, Between, ILike } from 'typeorm';
import { MaterialPackage, MaterialPackageStatus } from '../entities/MaterialPackage';

export class MaterialPackageRepository extends Repository<MaterialPackage> {
  constructor(dataSource: DataSource) {
    super(MaterialPackage, dataSource.createEntityManager());
  }

  async findWithFilters(query: any) {
    const {
      courseId,
      status,
      isActive,
      isSoldSeparately,
      keyword,
      minPrice,
      maxPrice,
      page = 1,
      pageSize = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: any = {};

    if (courseId) {
      where.courseId = courseId;
    }
    if (status) {
      where.status = status;
    }
    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    if (isSoldSeparately !== undefined) {
      where.isSoldSeparately = isSoldSeparately;
    }
    if (minPrice !== undefined && maxPrice !== undefined) {
      where.price = Between(minPrice, maxPrice);
    } else if (minPrice !== undefined) {
      where.price = Between(minPrice, Number.MAX_SAFE_INTEGER);
    } else if (maxPrice !== undefined) {
      where.price = Between(0, maxPrice);
    }
    if (keyword) {
      where.name = ILike(`%${keyword}%`);
    }

    const [items, total] = await this.findAndCount({
      where,
      relations: ['skus', 'items', 'course'],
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
      relations: ['skus', 'items', 'course', 'stockLogs'],
    });
  }

  async findOnSale() {
    return this.find({
      where: { status: MaterialPackageStatus.ON_SALE, isActive: true },
      relations: ['skus', 'items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByCourseId(courseId: string) {
    return this.find({
      where: { courseId, isActive: true },
      relations: ['skus', 'items'],
      order: { createdAt: 'DESC' },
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

  async findLowStock(stockWarning?: number) {
    const packages = await this.find({
      where: { isActive: true, status: MaterialPackageStatus.ON_SALE },
      relations: ['skus'],
    });
    return packages.filter((pkg) => {
      const warning = stockWarning ?? pkg.stockWarning;
      return pkg.stock <= warning;
    });
  }

  async updateStock(id: string, stock: number) {
    return this.update(id, { stock });
  }
}
