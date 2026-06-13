import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { ClassroomService } from '../services/classroom.service';

export class ClassroomController {
  private classroomService: ClassroomService;

  constructor(dataSource: DataSource) {
    this.classroomService = new ClassroomService(dataSource);
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const classroom = await this.classroomService.findOne(id);
      return success(res, classroom);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const classrooms = await this.classroomService.findAll();
      return success(res, classrooms);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const classroom = await this.classroomService.create(req.body);
      return success(res, classroom, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const classroom = await this.classroomService.update(id, req.body);
      return success(res, classroom);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.classroomService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async setStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const classroom = await this.classroomService.setStatus(id, status);
      return success(res, classroom);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
