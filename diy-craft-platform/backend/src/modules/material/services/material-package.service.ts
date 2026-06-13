import { DataSource } from 'typeorm';
import { EventEmitter } from 'events';
import { MaterialPackageRepository } from '../repositories/material-package.repository';
import { MaterialSkuRepository } from '../repositories/material-sku.repository';
import { MaterialItemRepository } from '../repositories/material-item.repository';
import { MaterialPackage, MaterialPackageStatus } from '../entities/MaterialPackage';
import { MaterialSKU, MaterialSKUStatus } from '../entities/MaterialSKU';
import { CreateMaterialPackageDto } from '../dto/create-material-package.dto';
import { UpdateMaterialPackageDto } from '../dto/update-material-package.dto';
import { QueryMaterialPackageDto } from '../dto/query-material.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export const materialPackageEvents = new EventEmitter();

export class MaterialPackageService {
  private materialPackageRepository: MaterialPackageRepository;
  private materialSkuRepository: MaterialSkuRepository;
  private materialItemRepository: MaterialItemRepository;

  constructor(dataSource: DataSource) {
    this.materialPackageRepository = new MaterialPackageRepository(dataSource);
    this.materialSkuRepository = new MaterialSkuRepository(dataSource);
    this.materialItemRepository = new MaterialItemRepository(dataSource);
  }

  async findAll(query: QueryMaterialPackageDto) {
    return this.materialPackageRepository.findWithFilters(query);
  }

  async findOnSale() {
    return this.materialPackageRepository.findOnSale();
  }

  async findOne(id: string) {
    const materialPackage = await this.materialPackageRepository.findByIdWithRelations(id);
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }
    return materialPackage;
  }

  async findByCourseId(courseId: string) {
    return this.materialPackageRepository.findByCourseId(courseId);
  }

  async create(dto: CreateMaterialPackageDto): Promise<MaterialPackage> {
    if (dto.name) {
      const exists = await this.materialPackageRepository.existsByName(dto.name);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '材料包名称已存在');
      }
    }

    const skuData = dto.skus?.map((skuDto) => ({
      ...skuDto,
      status: MaterialSKUStatus.ACTIVE,
    })) || [];

    const hasDefaultSku = skuData.some((sku) => sku.isDefault);
    if (skuData.length > 0 && !hasDefaultSku) {
      skuData[0].isDefault = true;
    }

    const totalStock = skuData.reduce((sum, sku) => sum + (sku.stock || 0), 0);

    const materialPackage = this.materialPackageRepository.create({
      ...dto,
      status: MaterialPackageStatus.DRAFT,
      stock: totalStock,
      skus: skuData,
      items: dto.items || [],
    });

    const saved = await this.materialPackageRepository.save(materialPackage);
    materialPackageEvents.emit('materialPackage:created', saved);
    return saved;
  }

  async update(id: string, dto: UpdateMaterialPackageDto): Promise<MaterialPackage> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }

    if (dto.name && dto.name !== materialPackage.name) {
      const exists = await this.materialPackageRepository.existsByName(dto.name, id);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '材料包名称已存在');
      }
    }

    Object.assign(materialPackage, dto);

    if (dto.skus) {
      const existingSkus = await this.materialSkuRepository.findByPackageId(id);
      for (const skuDto of dto.skus) {
        if (skuDto.id) {
          const sku = existingSkus.find((s) => s.id === skuDto.id);
          if (sku) {
            Object.assign(sku, skuDto);
            await this.materialSkuRepository.save(sku);
          }
        } else {
          const newSku = this.materialSkuRepository.create({
            ...skuDto,
            materialPackageId: id,
            status: MaterialSKUStatus.ACTIVE,
          });
          await this.materialSkuRepository.save(newSku);
        }
      }
      const totalStock = await this.materialSkuRepository.sumStockByPackageId(id);
      materialPackage.stock = totalStock;
    }

    if (dto.items) {
      const existingItems = await this.materialItemRepository.findByPackageId(id);
      for (const itemDto of dto.items) {
        if (itemDto.id) {
          const item = existingItems.find((i) => i.id === itemDto.id);
          if (item) {
            Object.assign(item, itemDto);
            await this.materialItemRepository.save(item);
          }
        } else {
          const newItem = this.materialItemRepository.create({
            ...itemDto,
            materialPackageId: id,
          });
          await this.materialItemRepository.save(newItem);
        }
      }
    }

    const updated = await this.materialPackageRepository.save(materialPackage);
    materialPackageEvents.emit('materialPackage:updated', updated);
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }
    materialPackage.status = MaterialPackageStatus.DELETED;
    materialPackage.isActive = false;
    await this.materialPackageRepository.save(materialPackage);
    materialPackageEvents.emit('materialPackage:deleted', { id });
    return true;
  }

  async onSale(id: string): Promise<MaterialPackage> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }
    if (materialPackage.status === MaterialPackageStatus.ON_SALE) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '材料包已上架');
    }
    materialPackage.status = MaterialPackageStatus.ON_SALE;
    const updated = await this.materialPackageRepository.save(materialPackage);
    materialPackageEvents.emit('materialPackage:onSale', updated);
    return updated;
  }

  async offSale(id: string): Promise<MaterialPackage> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }
    if (materialPackage.status === MaterialPackageStatus.OFF_SALE) {
      throw new BusinessException(ErrorCode.PARAM_ERROR, '材料包已下架');
    }
    materialPackage.status = MaterialPackageStatus.OFF_SALE;
    const updated = await this.materialPackageRepository.save(materialPackage);
    materialPackageEvents.emit('materialPackage:offSale', updated);
    return updated;
  }

  async toggleActive(id: string): Promise<MaterialPackage> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }
    materialPackage.isActive = !materialPackage.isActive;
    return this.materialPackageRepository.save(materialPackage);
  }

  async checkStock(id: string, quantity: number): Promise<boolean> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }
    return materialPackage.stock >= quantity;
  }

  async getLowStock() {
    return this.materialPackageRepository.findLowStock();
  }

  async refreshPackageStock(materialPackageId: string) {
    const totalStock = await this.materialSkuRepository.sumStockByPackageId(materialPackageId);
    await this.materialPackageRepository.updateStock(materialPackageId, totalStock);
    const updated = await this.materialPackageRepository.findOne({ where: { id: materialPackageId } });
    if (updated) {
      materialPackageEvents.emit('materialPackage:stockUpdated', updated);
    }
    return totalStock;
  }
}
