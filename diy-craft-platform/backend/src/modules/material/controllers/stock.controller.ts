import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { StockService } from '../services/stock.service';

export class StockController {
  private stockService: StockService;

  constructor(dataSource: DataSource) {
    this.stockService = new StockService(dataSource);
  }

  async findLogs(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const result = await this.stockService.findLogs(query);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findLogsByPackageId(req: Request, res: Response) {
    try {
      const { packageId } = req.params;
      const { limit } = req.query as any;
      const logs = await this.stockService.findLogsByPackageId(packageId, limit ? parseInt(limit, 10) : undefined);
      return success(res, logs);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findLogsBySkuId(req: Request, res: Response) {
    try {
      const { skuId } = req.params;
      const { limit } = req.query as any;
      const logs = await this.stockService.findLogsBySkuId(skuId, limit ? parseInt(limit, 10) : undefined);
      return success(res, logs);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async checkStock(req: Request, res: Response) {
    try {
      const result = await this.stockService.checkStock(req.body);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async adjustStock(req: Request, res: Response) {
    try {
      const result = await this.stockService.adjustStock(req.body);
      return success(res, result, '库存调整成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async increaseStock(req: Request, res: Response) {
    try {
      const { targetType, targetId, quantity, operator, remark } = req.body;
      const result = await this.stockService.increaseStock(targetType, targetId, quantity, operator, remark);
      return success(res, result, '库存增加成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async decreaseStock(req: Request, res: Response) {
    try {
      const { targetType, targetId, quantity, operator, remark } = req.body;
      const result = await this.stockService.decreaseStock(targetType, targetId, quantity, operator, remark);
      return success(res, result, '库存扣减成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async checkStockWarning(req: Request, res: Response) {
    try {
      const { packageId } = req.params;
      const result = await this.stockService.checkStockWarning(packageId);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async getStockWarnings(req: Request, res: Response) {
    try {
      const warnings = await this.stockService.getStockWarnings();
      return success(res, warnings);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
