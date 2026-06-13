import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { MaterialSkuService } from '../services/material-sku.service';

export class MaterialSkuController {
  private materialSkuService: MaterialSkuService;

  constructor(dataSource: DataSource) {
    this.materialSkuService = new MaterialSkuService(dataSource);
  }

  async findAll(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const result = await this.materialSkuService.findAll(query);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const sku = await this.materialSkuService.findOne(id);
      return success(res, sku);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findByPackageId(req: Request, res: Response) {
    try {
      const { packageId } = req.params;
      const skus = await this.materialSkuService.findByPackageId(packageId);
      return success(res, skus);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findDefaultByPackageId(req: Request, res: Response) {
    try {
      const { packageId } = req.params;
      const sku = await this.materialSkuService.findDefaultByPackageId(packageId);
      return success(res, sku);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { packageId } = req.params;
      const sku = await this.materialSkuService.create(packageId, req.body);
      return success(res, sku, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const sku = await this.materialSkuService.update(id, req.body);
      return success(res, sku);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.materialSkuService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async setDefault(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const sku = await this.materialSkuService.setDefault(id);
      return success(res, sku, '设置成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async checkStock(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { quantity } = req.body;
      const sufficient = await this.materialSkuService.checkStock(id, quantity);
      return success(res, { sufficient });
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
