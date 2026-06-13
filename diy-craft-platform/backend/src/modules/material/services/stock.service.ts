import { DataSource } from 'typeorm';
import { EventEmitter } from 'events';
import { StockLogRepository } from '../repositories/stock-log.repository';
import { MaterialSkuRepository } from '../repositories/material-sku.repository';
import { MaterialPackageRepository } from '../repositories/material-package.repository';
import { StockChangeType, StockTargetType } from '../entities/StockLog';
import { StockAdjustDto, StockCheckDto } from '../dto/stock-adjust.dto';
import { QueryStockLogDto } from '../dto/query-material.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export const stockEvents = new EventEmitter();

export class StockService {
  private stockLogRepository: StockLogRepository;
  private materialSkuRepository: MaterialSkuRepository;
  private materialPackageRepository: MaterialPackageRepository;

  constructor(dataSource: DataSource) {
    this.stockLogRepository = new StockLogRepository(dataSource);
    this.materialSkuRepository = new MaterialSkuRepository(dataSource);
    this.materialPackageRepository = new MaterialPackageRepository(dataSource);
  }

  async findLogs(query: QueryStockLogDto) {
    return this.stockLogRepository.findWithFilters(query);
  }

  async findLogsByPackageId(materialPackageId: string, limit?: number) {
    return this.stockLogRepository.findByPackageId(materialPackageId, limit);
  }

  async findLogsBySkuId(materialSkuId: string, limit?: number) {
    return this.stockLogRepository.findBySkuId(materialSkuId, limit);
  }

  async checkStock(dto: StockCheckDto): Promise<{ sufficient: boolean; currentStock: number }> {
    let currentStock = 0;

    if (dto.targetType === StockTargetType.PACKAGE) {
      if (!dto.materialPackageId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '材料包ID不能为空');
      }
      const materialPackage = await this.materialPackageRepository.findOne({ where: { id: dto.materialPackageId } });
      if (!materialPackage) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
      }
      currentStock = materialPackage.stock;
    } else if (dto.targetType === StockTargetType.SKU) {
      if (!dto.materialSkuId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, 'SKU ID不能为空');
      }
      const sku = await this.materialSkuRepository.findOne({ where: { id: dto.materialSkuId } });
      if (!sku) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
      }
      currentStock = sku.stock;
    }

    return {
      sufficient: currentStock >= dto.quantity,
      currentStock,
    };
  }

  async adjustStock(dto: StockAdjustDto) {
    if (dto.targetType === StockTargetType.PACKAGE && !dto.materialPackageId) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '材料包ID不能为空');
    }
    if (dto.targetType === StockTargetType.SKU && !dto.materialSkuId) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, 'SKU ID不能为空');
    }

    let beforeStock = 0;
    let afterStock = 0;

    if (dto.targetType === StockTargetType.SKU && dto.materialSkuId) {
      const sku = await this.materialSkuRepository.findOne({ where: { id: dto.materialSkuId } });
      if (!sku) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
      }
      beforeStock = sku.stock;
      afterStock = this.calculateNewStock(beforeStock, dto.changeType, dto.changeQuantity);

      if (afterStock < 0) {
        throw new BusinessException(ErrorCode.INSUFFICIENT_STOCK, '库存不足');
      }

      await this.materialSkuRepository.updateStock(dto.materialSkuId, afterStock);

      const totalStock = await this.materialSkuRepository.sumStockByPackageId(sku.materialPackageId);
      await this.materialPackageRepository.updateStock(sku.materialPackageId, totalStock);

      await this.stockLogRepository.createLog({
        targetType: dto.targetType,
        materialPackageId: sku.materialPackageId,
        materialSkuId: dto.materialSkuId,
        changeType: dto.changeType,
        changeQuantity: dto.changeQuantity,
        beforeStock,
        afterStock,
        operator: dto.operator,
        remark: dto.remark,
      });

      stockEvents.emit('stock:changed', {
        targetType: StockTargetType.SKU,
        materialSkuId: dto.materialSkuId,
        materialPackageId: sku.materialPackageId,
        changeType: dto.changeType,
        changeQuantity: dto.changeQuantity,
        beforeStock,
        afterStock,
      });

      this.checkStockWarning(sku.materialPackageId);

      return { beforeStock, afterStock };
    }

    if (dto.targetType === StockTargetType.PACKAGE && dto.materialPackageId) {
      const materialPackage = await this.materialPackageRepository.findOne({ where: { id: dto.materialPackageId } });
      if (!materialPackage) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
      }
      beforeStock = materialPackage.stock;
      afterStock = this.calculateNewStock(beforeStock, dto.changeType, dto.changeQuantity);

      if (afterStock < 0) {
        throw new BusinessException(ErrorCode.INSUFFICIENT_STOCK, '库存不足');
      }

      await this.materialPackageRepository.updateStock(dto.materialPackageId, afterStock);

      await this.stockLogRepository.createLog({
        targetType: dto.targetType,
        materialPackageId: dto.materialPackageId,
        changeType: dto.changeType,
        changeQuantity: dto.changeQuantity,
        beforeStock,
        afterStock,
        operator: dto.operator,
        remark: dto.remark,
      });

      stockEvents.emit('stock:changed', {
        targetType: StockTargetType.PACKAGE,
        materialPackageId: dto.materialPackageId,
        changeType: dto.changeType,
        changeQuantity: dto.changeQuantity,
        beforeStock,
        afterStock,
      });

      this.checkStockWarning(dto.materialPackageId);

      return { beforeStock, afterStock };
    }

    throw new BusinessException(ErrorCode.PARAM_ERROR, '无效的库存调整请求');
  }

  async decreaseStock(
    targetType: string,
    targetId: string,
    quantity: number,
    operator?: string,
    remark?: string
  ) {
    if (quantity <= 0) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '扣减数量必须大于0');
    }
    return this.adjustStock({
      targetType,
      materialPackageId: targetType === StockTargetType.PACKAGE ? targetId : undefined,
      materialSkuId: targetType === StockTargetType.SKU ? targetId : undefined,
      changeType: StockChangeType.OUT,
      changeQuantity: quantity,
      operator,
      remark,
    });
  }

  async increaseStock(
    targetType: string,
    targetId: string,
    quantity: number,
    operator?: string,
    remark?: string
  ) {
    if (quantity <= 0) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '增加数量必须大于0');
    }
    return this.adjustStock({
      targetType,
      materialPackageId: targetType === StockTargetType.PACKAGE ? targetId : undefined,
      materialSkuId: targetType === StockTargetType.SKU ? targetId : undefined,
      changeType: StockChangeType.IN,
      changeQuantity: quantity,
      operator,
      remark,
    });
  }

  async checkStockWarning(materialPackageId: string) {
    const materialPackage = await this.materialPackageRepository.findByIdWithRelations(materialPackageId);
    if (!materialPackage) return;

    const warningThreshold = materialPackage.stockWarning || 0;
    const isLowStock = materialPackage.stock <= warningThreshold;

    if (isLowStock) {
      stockEvents.emit('stock:warning', {
        materialPackageId,
        name: materialPackage.name,
        currentStock: materialPackage.stock,
        warningThreshold,
      });
    }

    return {
      isLowStock,
      currentStock: materialPackage.stock,
      warningThreshold,
    };
  }

  async getStockWarnings() {
    const lowStockPackages = await this.materialPackageRepository.findLowStock();
    return lowStockPackages.map((pkg) => ({
      materialPackageId: pkg.id,
      name: pkg.name,
      currentStock: pkg.stock,
      warningThreshold: pkg.stockWarning || 0,
    }));
  }

  private calculateNewStock(beforeStock: number, changeType: string, changeQuantity: number): number {
    switch (changeType) {
      case StockChangeType.IN:
      case StockChangeType.RETURN:
        return beforeStock + changeQuantity;
      case StockChangeType.OUT:
      case StockChangeType.LOST:
        return beforeStock - changeQuantity;
      case StockChangeType.ADJUST:
        return changeQuantity;
      default:
        throw new BusinessException(ErrorCode.PARAM_ERROR, '无效的变更类型');
    }
  }
}
