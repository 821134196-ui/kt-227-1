import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { TagService } from '../services/tag.service';

export class TagController {
  private tagService: TagService;

  constructor(dataSource: DataSource) {
    this.tagService = new TagService(dataSource);
  }

  async findAll(req: Request, res: Response) {
    try {
      const tags = await this.tagService.findAll();
      return success(res, tags);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findHot(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const tags = await this.tagService.findHot(limit);
      return success(res, tags);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tag = await this.tagService.findOne(id);
      return success(res, tag);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const tag = await this.tagService.create(req.body);
      return success(res, tag, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tag = await this.tagService.update(id, req.body);
      return success(res, tag);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.tagService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
