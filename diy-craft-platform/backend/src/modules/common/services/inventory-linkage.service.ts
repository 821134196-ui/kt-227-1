import { DataSource } from 'typeorm';
import { config } from '../../../config';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { CourseSchedule } from '../../course/entities/CourseSchedule';
import { MaterialPackage } from '../../material/entities/MaterialPackage';
import { MaterialSKU } from '../../material/entities/MaterialSKU';
import { Order, OrderStatus } from '../../order/entities/Order';
import { OrderItem, OrderItemType } from '../../order/entities/OrderItem';
import { ScheduleStatus } from '../../course/entities/CourseSchedule';
import { MaterialSKUStatus } from '../../material/entities/MaterialSKU';

export interface MaterialSkuItem {
  skuId: string;
  quantity: number;
}

export interface EnrollmentStockCheckResult {
  scheduleAvailable: boolean;
  scheduleRemaining: number;
  skuResults: Array<{
    skuId: string;
    sufficient: boolean;
    currentStock: number;
    required: number;
  }>;
  allSufficient: boolean;
}

export interface LowStockWarning {
  materialPackageId: string;
  name: string;
  currentStock: number;
  warningThreshold: number;
  skus: Array<{
    skuId: string;
    skuCode: string;
    name: string;
    currentStock: number;
  }>;
}

export class InventoryLinkageService {
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async checkEnrollmentAndStock(
    scheduleId: string,
    materialSkuItems: MaterialSkuItem[]
  ): Promise<EnrollmentStockCheckResult> {
    const scheduleRepo = this.dataSource.getRepository(CourseSchedule);
    const skuRepo = this.dataSource.getRepository(MaterialSKU);

    const schedule = await scheduleRepo.findOne({
      where: { id: scheduleId },
      select: ['id', 'maxCapacity', 'enrolledCount', 'status'],
    });

    if (!schedule) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程排期不存在');
    }

    const scheduleRemaining = schedule.maxCapacity - schedule.enrolledCount;
    const scheduleAvailable =
      scheduleRemaining > 0 && schedule.status === ScheduleStatus.CONFIRMED;

    const skuResults: EnrollmentStockCheckResult['skuResults'] = [];
    let allSufficient = scheduleAvailable;

    for (const item of materialSkuItems) {
      const sku = await skuRepo.findOne({
        where: { id: item.skuId },
        select: ['id', 'stock', 'status'],
      });

      if (!sku) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, `SKU ${item.skuId} 不存在`);
      }

      const sufficient = sku.stock >= item.quantity && sku.status === MaterialSKUStatus.ACTIVE;
      if (!sufficient) {
        allSufficient = false;
      }

      skuResults.push({
        skuId: item.skuId,
        sufficient,
        currentStock: sku.stock,
        required: item.quantity,
      });
    }

    return {
      scheduleAvailable,
      scheduleRemaining,
      skuResults,
      allSufficient,
    };
  }

  async reserveForOrder(
    orderId: string,
    scheduleId: string,
    materialSkuItems: MaterialSkuItem[]
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const scheduleRepo = manager.getRepository(CourseSchedule);
      const skuRepo = manager.getRepository(MaterialSKU);
      const orderRepo = manager.getRepository(Order);

      const order = await orderRepo.findOne({ where: { id: orderId } });
      if (!order) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
      }
      if (order.status !== OrderStatus.PENDING) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单状态不允许预占');
      }

      const schedule = await scheduleRepo.findOne({
        where: { id: scheduleId },
        select: ['id', 'maxCapacity', 'enrolledCount', 'status'],
      });

      if (!schedule) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '课程排期不存在');
      }
      if (schedule.status !== ScheduleStatus.CONFIRMED) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '排期未确认，无法报名');
      }

      const scheduleResult = await scheduleRepo
        .createQueryBuilder()
        .update(CourseSchedule)
        .set({ enrolledCount: () => 'enrolled_count + 1' })
        .where('id = :id', { id: scheduleId })
        .andWhere('enrolled_count + 1 <= max_capacity')
        .execute();

      if (!scheduleResult.affected || scheduleResult.affected === 0) {
        throw new BusinessException(ErrorCode.INSUFFICIENT_QUOTA, '课程名额不足');
      }

      for (const item of materialSkuItems) {
        const skuResult = await skuRepo
          .createQueryBuilder()
          .update(MaterialSKU)
          .set({ stock: () => `stock - ${item.quantity}` })
          .where('id = :id', { id: item.skuId })
          .andWhere('stock >= :quantity', { quantity: item.quantity })
          .andWhere('status = :status', { status: MaterialSKUStatus.ACTIVE })
          .execute();

        if (!skuResult.affected || skuResult.affected === 0) {
          throw new BusinessException(ErrorCode.INSUFFICIENT_STOCK, `SKU ${item.skuId} 库存不足`);
        }

        const sku = await skuRepo.findOne({ where: { id: item.skuId } });
        if (sku) {
          const materialPackageRepo = manager.getRepository(MaterialPackage);
          const totalStock = await skuRepo
            .createQueryBuilder('sku')
            .select('COALESCE(SUM(sku.stock), 0)', 'total')
            .where('sku.material_package_id = :materialPackageId', {
              materialPackageId: sku.materialPackageId,
            })
            .andWhere('sku.status = :status', { status: MaterialSKUStatus.ACTIVE })
            .getRawOne();

          await materialPackageRepo.update(sku.materialPackageId, {
            stock: parseInt(totalStock.total, 10) || 0,
          });
        }
      }
    });
  }

  async confirmPayment(orderId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const orderItemRepo = manager.getRepository(OrderItem);

      const order = await orderRepo.findOne({ where: { id: orderId } });
      if (!order) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
      }
      if (order.status !== OrderStatus.PENDING) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单状态不允许确认支付');
      }

      const items = await orderItemRepo.find({
        where: { orderId },
        relations: ['courseSchedule', 'materialPackage', 'materialSku'],
      });
      const hasSchedule = items.some((item: OrderItem) => item.itemType === OrderItemType.COURSE_SCHEDULE);
      const hasMaterial = items.some(
        (item: OrderItem) =>
          item.itemType === OrderItemType.MATERIAL_PACKAGE ||
          item.itemType === OrderItemType.MATERIAL_SKU
      );

      if (!hasSchedule && !hasMaterial) {
        return;
      }

      await orderRepo.update(orderId, { status: OrderStatus.PAID });
    });
  }

  async releaseReservation(orderId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const orderItemRepo = manager.getRepository(OrderItem);
      const scheduleRepo = manager.getRepository(CourseSchedule);
      const skuRepo = manager.getRepository(MaterialSKU);
      const materialPackageRepo = manager.getRepository(MaterialPackage);

      const order = await orderRepo.findOne({ where: { id: orderId } });
      if (!order) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
      }

      const items = await orderItemRepo.find({
        where: { orderId },
        relations: ['courseSchedule', 'materialPackage', 'materialSku'],
      });

      for (const item of items) {
        if (item.itemType === OrderItemType.COURSE_SCHEDULE) {
          const scheduleResult = await scheduleRepo
            .createQueryBuilder()
            .update(CourseSchedule)
            .set({ enrolledCount: () => 'enrolled_count - 1' })
            .where('id = :id', { id: item.itemId })
            .andWhere('enrolled_count - 1 >= 0')
            .execute();

          if (!scheduleResult.affected || scheduleResult.affected === 0) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, '释放课程名额失败');
          }
        }

        if (item.itemType === OrderItemType.MATERIAL_SKU) {
          const skuResult = await skuRepo
            .createQueryBuilder()
            .update(MaterialSKU)
            .set({ stock: () => `stock + ${item.quantity}` })
            .where('id = :id', { id: item.itemId })
            .execute();

          if (!skuResult.affected || skuResult.affected === 0) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, '释放SKU库存失败');
          }

          const sku = await skuRepo.findOne({ where: { id: item.itemId } });
          if (sku) {
            const totalStock = await skuRepo
              .createQueryBuilder('sku')
              .select('COALESCE(SUM(sku.stock), 0)', 'total')
              .where('sku.material_package_id = :materialPackageId', {
                materialPackageId: sku.materialPackageId,
              })
              .andWhere('sku.status = :status', { status: MaterialSKUStatus.ACTIVE })
              .getRawOne();

            await materialPackageRepo.update(sku.materialPackageId, {
              stock: parseInt(totalStock.total, 10) || 0,
            });
          }
        }
      }

      if (order.status === OrderStatus.PENDING) {
        await orderRepo.update(orderId, { status: OrderStatus.CANCELLED });
      }
    });
  }

  async syncMaterialPackageStock(materialPackageId: string): Promise<{ updated: boolean; stock: number }> {
    const materialPackageRepo = this.dataSource.getRepository(MaterialPackage);
    const skuRepo = this.dataSource.getRepository(MaterialSKU);

    const materialPackage = await materialPackageRepo.findOne({
      where: { id: materialPackageId },
    });

    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }

    const totalStock = await skuRepo
      .createQueryBuilder('sku')
      .select('COALESCE(SUM(sku.stock), 0)', 'total')
      .where('sku.material_package_id = :materialPackageId', { materialPackageId })
      .andWhere('sku.status = :status', { status: MaterialSKUStatus.ACTIVE })
      .getRawOne();

    const newStock = parseInt(totalStock.total, 10) || 0;
    const updated = materialPackage.stock !== newStock;

    if (updated) {
      await materialPackageRepo.update(materialPackageId, { stock: newStock });
    }

    return { updated, stock: newStock };
  }

  async checkStockWarnings(): Promise<LowStockWarning[]> {
    const materialPackageRepo = this.dataSource.getRepository(MaterialPackage);
    const skuRepo = this.dataSource.getRepository(MaterialSKU);

    const packages = await materialPackageRepo.find({
      where: { isActive: true },
      relations: ['skus'],
    });

    const warnings: LowStockWarning[] = [];

    for (const pkg of packages) {
      const warningThreshold = pkg.stockWarning || 0;
      if (pkg.stock <= warningThreshold) {
        const skuDetails: LowStockWarning['skus'] = [];
        for (const sku of pkg.skus) {
          if (sku.status === MaterialSKUStatus.ACTIVE) {
            skuDetails.push({
              skuId: sku.id,
              skuCode: sku.skuCode,
              name: sku.name,
              currentStock: sku.stock,
            });
          }
        }

        warnings.push({
          materialPackageId: pkg.id,
          name: pkg.name,
          currentStock: pkg.stock,
          warningThreshold,
          skus: skuDetails,
        });
      }
    }

    return warnings;
  }

  async cleanExpiredReservations(timeoutMinutes: number = 30): Promise<{
    processedCount: number;
    successCount: number;
    failedOrderIds: string[];
  }> {
    const orderRepo = this.dataSource.getRepository(Order);

    const cutoffTime = new Date(Date.now() - timeoutMinutes * 60 * 1000);

    const expiredOrders = await orderRepo.find({
      where: { status: OrderStatus.PENDING },
    });

    const targetOrders = expiredOrders.filter(
      (order) => new Date(order.createdAt) < cutoffTime
    );

    let successCount = 0;
    const failedOrderIds: string[] = [];

    for (const order of targetOrders) {
      try {
        await this.releaseReservation(order.id);
        successCount++;
      } catch (error) {
        failedOrderIds.push(order.id);
      }
    }

    return {
      processedCount: targetOrders.length,
      successCount,
      failedOrderIds,
    };
  }

  async syncAllMaterialPackageStock(): Promise<{
    totalCount: number;
    updatedCount: number;
  }> {
    const materialPackageRepo = this.dataSource.getRepository(MaterialPackage);

    const packages = await materialPackageRepo.find({
      select: ['id'],
    });

    let updatedCount = 0;

    for (const pkg of packages) {
      const result = await this.syncMaterialPackageStock(pkg.id);
      if (result.updated) {
        updatedCount++;
      }
    }

    return {
      totalCount: packages.length,
      updatedCount,
    };
  }
}
