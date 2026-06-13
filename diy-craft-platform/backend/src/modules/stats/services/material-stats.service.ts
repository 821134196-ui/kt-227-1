import { DataSource } from 'typeorm';
import { MaterialPackage } from '../../material/entities/MaterialPackage';
import { MaterialSKU } from '../../material/entities/MaterialSKU';
import { OrderItem, OrderItemType } from '../../order/entities/OrderItem';
import { Order, OrderStatus } from '../../order/entities/Order';
import { Course } from '../../course/entities/Course';

export interface MaterialSalesRank {
  materialPackageId: string;
  materialName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface CourseMaterialSales {
  courseId: string;
  courseTitle: string;
  materials: Array<{
    materialPackageId: string;
    materialName: string;
    totalQuantity: number;
    totalRevenue: number;
  }>;
}

export interface LowStockMaterial {
  materialPackageId: string;
  materialName: string;
  stock: number;
  stockWarning: number;
  skus: Array<{
    skuId: string;
    skuName: string;
    stock: number;
  }>;
}

export class MaterialStatsService {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async getMaterialSalesRank(limit = 10): Promise<MaterialSalesRank[]> {
    const orderItemRepo = this.dataSource.getRepository(OrderItem);

    const results = await orderItemRepo
      .createQueryBuilder('orderItem')
      .leftJoin(Order, 'order', 'order.id = orderItem.orderId')
      .leftJoin(MaterialPackage, 'material', 'material.id = orderItem.itemId')
      .select([
        'orderItem.itemId as materialPackageId',
        'material.name as materialName',
        'SUM(orderItem.quantity) as totalQuantity',
        'COALESCE(SUM(orderItem.subtotal), 0) as totalRevenue',
      ])
      .where('orderItem.itemType = :itemType', { itemType: OrderItemType.MATERIAL_PACKAGE })
      .andWhere('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
      .groupBy('orderItem.itemId, material.name')
      .orderBy('totalQuantity', 'DESC')
      .limit(limit)
      .getRawMany();

    return results.map((r) => ({
      materialPackageId: r.materialPackageId,
      materialName: r.materialName,
      totalQuantity: Number(r.totalQuantity) || 0,
      totalRevenue: Number(r.totalRevenue) || 0,
    }));
  }

  async getCourseMaterialSales(instructorId?: string): Promise<CourseMaterialSales[]> {
    const orderItemRepo = this.dataSource.getRepository(OrderItem);

    const queryBuilder = orderItemRepo
      .createQueryBuilder('orderItem')
      .leftJoin(Order, 'order', 'order.id = orderItem.orderId')
      .leftJoin(MaterialPackage, 'material', 'material.id = orderItem.itemId')
      .leftJoin(Course, 'course', 'course.id = material.courseId')
      .select([
        'course.id as courseId',
        'course.title as courseTitle',
        'material.id as materialPackageId',
        'material.name as materialName',
        'SUM(orderItem.quantity) as totalQuantity',
        'COALESCE(SUM(orderItem.subtotal), 0) as totalRevenue',
      ])
      .where('orderItem.itemType = :itemType', { itemType: OrderItemType.MATERIAL_PACKAGE })
      .andWhere('order.status = :orderStatus', { orderStatus: OrderStatus.PAID })
      .andWhere('material.courseId IS NOT NULL');

    if (instructorId) {
      queryBuilder
        .leftJoin(
          (await import('../../user/entities/Instructor')).Instructor,
          'instructor',
          'instructor.userId = (SELECT "instructorId" FROM courses WHERE id = course.id)'
        )
        .andWhere('course.instructorId = :instructorId', { instructorId });
    }

    const results = await queryBuilder
      .groupBy('course.id, course.title, material.id, material.name')
      .orderBy('totalQuantity', 'DESC')
      .getRawMany();

    const courseMap = new Map<string, CourseMaterialSales>();

    results.forEach((r) => {
      if (!courseMap.has(r.courseId)) {
        courseMap.set(r.courseId, {
          courseId: r.courseId,
          courseTitle: r.courseTitle,
          materials: [],
        });
      }
      courseMap.get(r.courseId)!.materials.push({
        materialPackageId: r.materialPackageId,
        materialName: r.materialName,
        totalQuantity: Number(r.totalQuantity) || 0,
        totalRevenue: Number(r.totalRevenue) || 0,
      });
    });

    return Array.from(courseMap.values());
  }

  async getLowStockMaterials(): Promise<LowStockMaterial[]> {
    const materialRepo = this.dataSource.getRepository(MaterialPackage);
    const skuRepo = this.dataSource.getRepository(MaterialSKU);

    const materials = await materialRepo
      .createQueryBuilder('material')
      .where('material.stockWarning > 0')
      .andWhere('material.stock <= material.stockWarning')
      .andWhere('material.status != :status', { status: 'DELETED' })
      .orderBy('material.stock', 'ASC')
      .getMany();

    const materialIds = materials.map((m) => m.id);

    const skus = materialIds.length
      ? await skuRepo
          .createQueryBuilder('sku')
          .where('sku.materialPackageId IN (:...materialIds)', { materialIds })
          .andWhere('sku.status != :status', { status: 'DELETED' })
          .getMany()
      : [];

    const skuMap = new Map<string, typeof skus>();
    skus.forEach((sku) => {
      if (!skuMap.has(sku.materialPackageId)) {
        skuMap.set(sku.materialPackageId, []);
      }
      skuMap.get(sku.materialPackageId)!.push(sku);
    });

    return materials.map((material) => ({
      materialPackageId: material.id,
      materialName: material.name,
      stock: material.stock,
      stockWarning: material.stockWarning,
      skus: (skuMap.get(material.id) || []).map((sku) => ({
        skuId: sku.id,
        skuName: sku.name,
        stock: sku.stock,
      })),
    }));
  }
}
