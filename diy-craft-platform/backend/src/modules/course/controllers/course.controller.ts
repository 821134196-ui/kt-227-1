import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { CourseService } from '../services/course.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

export class CourseController {
  private courseService: CourseService;

  constructor(dataSource: DataSource) {
    this.courseService = new CourseService(dataSource);
  }

  async findPublished(req: Request, res: Response) {
    try {
      const courses = await this.courseService.findPublished();
      return success(res, courses);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const course = await this.courseService.findOne(id);
      return success(res, course);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const result = await this.courseService.findAll(query);
      return success(res, result);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findMyCourses(req: Request, res: Response) {
    try {
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const courses = await this.courseService.findMyCourses(user!.userId);
      return success(res, courses);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const course = await this.courseService.create(req.body);
      return success(res, course, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const course = await this.courseService.update(id, req.body);
      return success(res, course);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.courseService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async publish(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const course = await this.courseService.publish(id);
      return success(res, course, '发布成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async archive(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const course = await this.courseService.archive(id);
      return success(res, course, '归档成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
