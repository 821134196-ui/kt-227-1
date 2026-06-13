import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { MaterialPackageService } from '../services/material-package.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

export class MaterialPackageController {
  private materialPackageService: MaterialPackageService;

  constructor(dataSource: DataSource) {
    this.materialPackageService = new MaterialPackageService(dataSource);
  }

  async findOnSale(req: Request, res: Response) {
    try {
      const packages = await this.materialPackageService.findOnSale();
      return success(res, packages);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const result = await this.materialPackageService.findAll(query);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const materialPackage = await this.materialPackageService.findOne(id);
      return success(res, materialPackage);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findByCourseId(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const packages = await this.materialPackageService.findByCourseId(courseId);
      return success(res, packages);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const materialPackage = await this.materialPackageService.create(req.body);
      return success(res, materialPackage, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const materialPackage = await this.materialPackageService.update(id, req.body);
      return success(res, materialPackage);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.materialPackageService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async onSale(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const materialPackage = await this.materialPackageService.onSale(id);
      return success(res, materialPackage, '上架成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async offSale(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const materialPackage = await this.materialPackageService.offSale(id);
      return success(res, materialPackage, '下架成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async toggleActive(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const materialPackage = await this.materialPackageService.toggleActive(id);
      return success(res, materialPackage);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async checkStock(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { quantity } = req.body;
      const sufficient = await this.materialPackageService.checkStock(id, quantity);
      return success(res, { sufficient });
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async getLowStock(req: Request, res: Response) {
    try {
      const lowStockPackages = await this.materialPackageService.getLowStock();
      return success(res, lowStockPackages);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
