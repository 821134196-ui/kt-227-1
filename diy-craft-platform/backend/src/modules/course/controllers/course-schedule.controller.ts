import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { CourseScheduleService } from '../services/course-schedule.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

export class CourseScheduleController {
  private scheduleService: CourseScheduleService;

  constructor(dataSource: DataSource) {
    this.scheduleService = new CourseScheduleService(dataSource);
  }

  async getCalendar(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const calendar = await this.scheduleService.getCalendar(query);
      return success(res, calendar);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async getMonthCalendar(req: Request, res: Response) {
    try {
      const query = { ...req.query, viewType: 'month' } as any;
      const calendar = await this.scheduleService.getCalendar(query);
      return success(res, calendar);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async getWeekCalendar(req: Request, res: Response) {
    try {
      const query = { ...req.query, viewType: 'week' } as any;
      const calendar = await this.scheduleService.getCalendar(query);
      return success(res, calendar);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findByCourseId(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const schedules = await this.scheduleService.findByCourseId(courseId);
      return success(res, schedules);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async checkAvailability(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const availability = await this.scheduleService.checkAvailability(id);
      return success(res, availability);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const schedule = await this.scheduleService.findOne(id);
      return success(res, schedule);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const query = req.query as any;
      const schedules = await this.scheduleService.findAll(query);
      return success(res, schedules);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async findMySchedules(req: Request, res: Response) {
    try {
      const user = (req as Request & { user?: CurrentUserPayload }).user;
      const schedules = await this.scheduleService.findMySchedules(user!.userId);
      return success(res, schedules);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async create(req: Request, res: Response) {
    try {
      const schedule = await this.scheduleService.create(req.body);
      return success(res, schedule, '创建成功', 201);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const schedule = await this.scheduleService.update(id, req.body);
      return success(res, schedule);
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.scheduleService.remove(id);
      return success(res, null, '删除成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async cancel(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const schedule = await this.scheduleService.cancel(id);
      return success(res, schedule, '取消成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async incrementEnrollment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { count = 1 } = req.body;
      await this.scheduleService.incrementEnrollment(id, count);
      return success(res, null, '报名成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }

  async decrementEnrollment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { count = 1 } = req.body;
      await this.scheduleService.decrementEnrollment(id, count);
      return success(res, null, '取消报名成功');
    } catch (err: any) {
      return error(res, err.message, err.statusCode || 500);
    }
  }
}
