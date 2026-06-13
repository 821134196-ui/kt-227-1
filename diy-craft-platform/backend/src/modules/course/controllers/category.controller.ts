import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { CategoryService } from '../services/category.service';

export class CategoryController {
  private categoryService: CategoryService;

  constructor(dataSource: DataSource) {
    this.categoryService = new CategoryService(dataSource);
  }

  async findTree(req: Request, res: Response) {
    try {
      const categories = await this.categoryService.findTree();
      return success(res, categories);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async getStats(req: Request, res: Response) {
    try {
      const stats = await this.categoryService.getStats();
      return success(res, stats);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const category = await this.categoryService.findOne(id);
      return success(res, category);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const categories = await this.categoryService.findAll();
      return success(res, categories);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const category = await this.categoryService.create(req.body);
      return success(res, category, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const category = await this.categoryService.update(id, req.body);
      return success(res, category);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.categoryService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
