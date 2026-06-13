import { DataSource } from 'typeorm';
import { EventEmitter } from 'events';
import { MaterialSkuRepository } from '../repositories/material-sku.repository';
import { MaterialItemRepository } from '../repositories/material-item.repository';
import { MaterialPackageRepository } from '../repositories/material-package.repository';
import { MaterialSKU, MaterialSKUStatus } from '../entities/MaterialSKU';
import { CreateSkuDto } from '../dto/create-sku.dto';
import { UpdateSkuDto } from '../dto/update-sku.dto';
import { QueryMaterialSkuDto } from '../dto/query-material.dto';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';

export const materialSkuEvents = new EventEmitter();

export class MaterialSkuService {
  private materialSkuRepository: MaterialSkuRepository;
  private materialItemRepository: MaterialItemRepository;
  private materialPackageRepository: MaterialPackageRepository;

  constructor(dataSource: DataSource) {
    this.materialSkuRepository = new MaterialSkuRepository(dataSource);
    this.materialItemRepository = new MaterialItemRepository(dataSource);
    this.materialPackageRepository = new MaterialPackageRepository(dataSource);
  }

  async findAll(query: QueryMaterialSkuDto) {
    return this.materialSkuRepository.findWithFilters(query);
  }

  async findOne(id: string) {
    const sku = await this.materialSkuRepository.findByIdWithRelations(id);
    if (!sku) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
    }
    return sku;
  }

  async findByPackageId(materialPackageId: string) {
    return this.materialSkuRepository.findByPackageId(materialPackageId);
  }

  async findDefaultByPackageId(materialPackageId: string) {
    return this.materialSkuRepository.findDefaultByPackageId(materialPackageId);
  }

  async create(materialPackageId: string, dto: CreateSkuDto): Promise<MaterialSKU> {
    const materialPackage = await this.materialPackageRepository.findOne({ where: { id: materialPackageId } });
    if (!materialPackage) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '材料包不存在');
    }

    if (dto.skuCode) {
      const exists = await this.materialSkuRepository.existsBySkuCode(dto.skuCode);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, 'SKU编码已存在');
      }
    }

    if (dto.materialItemId) {
      const item = await this.materialItemRepository.findOne({ where: { id: dto.materialItemId } });
      if (!item) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '材料项不存在');
      }
    }

    if (dto.isDefault) {
      const existingDefault = await this.materialSkuRepository.findDefaultByPackageId(materialPackageId);
      if (existingDefault) {
        existingDefault.isDefault = false;
        await this.materialSkuRepository.save(existingDefault);
      }
    } else {
      const existingSkus = await this.materialSkuRepository.findByPackageId(materialPackageId);
      if (existingSkus.length === 0) {
        dto.isDefault = true;
      }
    }

    const sku = this.materialSkuRepository.create({
      ...dto,
      materialPackageId,
      status: MaterialSKUStatus.ACTIVE,
    });

    const saved = await this.materialSkuRepository.save(sku);
    materialSkuEvents.emit('sku:created', saved);

    const totalStock = await this.materialSkuRepository.sumStockByPackageId(materialPackageId);
    await this.materialPackageRepository.updateStock(materialPackageId, totalStock);

    return saved;
  }

  async update(id: string, dto: UpdateSkuDto): Promise<MaterialSKU> {
    const sku = await this.materialSkuRepository.findOne({ where: { id } });
    if (!sku) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
    }

    if (dto.skuCode && dto.skuCode !== sku.skuCode) {
      const exists = await this.materialSkuRepository.existsBySkuCode(dto.skuCode, id);
      if (exists) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, 'SKU编码已存在');
      }
    }

    if (dto.materialItemId) {
      const item = await this.materialItemRepository.findOne({ where: { id: dto.materialItemId } });
      if (!item) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '材料项不存在');
      }
    }

    if (dto.isDefault && !sku.isDefault) {
      const existingDefault = await this.materialSkuRepository.findDefaultByPackageId(sku.materialPackageId);
      if (existingDefault && existingDefault.id !== id) {
        existingDefault.isDefault = false;
        await this.materialSkuRepository.save(existingDefault);
      }
    }

    Object.assign(sku, dto);
    const updated = await this.materialSkuRepository.save(sku);
    materialSkuEvents.emit('sku:updated', updated);

    if (dto.stock !== undefined) {
      const totalStock = await this.materialSkuRepository.sumStockByPackageId(sku.materialPackageId);
      await this.materialPackageRepository.updateStock(sku.materialPackageId, totalStock);
    }

    return updated;
  }

  async remove(id: string): Promise<boolean> {
    const sku = await this.materialSkuRepository.findOne({ where: { id } });
    if (!sku) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
    }
    sku.status = MaterialSKUStatus.DELETED;
    await this.materialSkuRepository.save(sku);
    materialSkuEvents.emit('sku:deleted', { id, materialPackageId: sku.materialPackageId });

    const totalStock = await this.materialSkuRepository.sumStockByPackageId(sku.materialPackageId);
    await this.materialPackageRepository.updateStock(sku.materialPackageId, totalStock);

    return true;
  }

  async setDefault(id: string): Promise<MaterialSKU> {
    const sku = await this.materialSkuRepository.findOne({ where: { id } });
    if (!sku) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
    }
    if (sku.isDefault) {
      return sku;
    }

    const existingDefault = await this.materialSkuRepository.findDefaultByPackageId(sku.materialPackageId);
    if (existingDefault) {
      existingDefault.isDefault = false;
      await this.materialSkuRepository.save(existingDefault);
    }

    sku.isDefault = true;
    return this.materialSkuRepository.save(sku);
  }

  async checkStock(id: string, quantity: number): Promise<boolean> {
    const sku = await this.materialSkuRepository.findOne({ where: { id } });
    if (!sku) {
      throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, 'SKU不存在');
    }
    return sku.stock >= quantity;
  }
}
