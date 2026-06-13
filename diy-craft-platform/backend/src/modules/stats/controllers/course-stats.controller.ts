import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { CourseStatsService } from '../services/course-stats.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';
import { UserRole } from '../../user/entities/User';
import { Instructor } from '../../user/entities/Instructor';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class CourseStatsController {
  private courseStatsService: CourseStatsService;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.courseStatsService = new CourseStatsService(dataSource);
    this.dataSource = dataSource;
  }

  private async getInstructorIdForLecturer(userId: string): Promise<string | undefined> {
    const instructorRepo = this.dataSource.getRepository(Instructor);
    const instructor = await instructorRepo.findOne({ where: { userId } });
    return instructor?.id;
  }

  getOccupancyRate: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userRole = req.user?.role as string;
      const userId = req.user?.userId as unknown as string;

      let instructorId: string | undefined;
      if (userRole === UserRole.LECTURER) {
        if (!userId) {
          throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        instructorId = await this.getInstructorIdForLecturer(userId);
      }

      const result = await this.courseStatsService.getCourseOccupancyRate(instructorId);
      return success(res, result, '获取课程满员率成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取课程满员率失败', 500);
    }
  };

  getPopularCourses: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const userRole = req.user?.role as string;
      const userId = req.user?.userId as unknown as string;

      let instructorId: string | undefined;
      if (userRole === UserRole.LECTURER) {
        if (!userId) {
          throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        instructorId = await this.getInstructorIdForLecturer(userId);
      }

      const result = await this.courseStatsService.getPopularCourses(limit, instructorId);
      return success(res, result, '获取热门课程排行成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取热门课程排行失败', 500);
    }
  };

  getCategoryCourseCounts: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const result = await this.courseStatsService.getCategoryCourseCounts();
      return success(res, result, '获取各分类课程数成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取各分类课程数失败', 500);
    }
  };

  getRepurchaseData: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userRole = req.user?.role as string;
      const userId = req.user?.userId as unknown as string;

      let instructorId: string | undefined;
      if (userRole === UserRole.LECTURER) {
        if (!userId) {
          throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        instructorId = await this.getInstructorIdForLecturer(userId);
      }

      const result = await this.courseStatsService.getRepurchaseData(instructorId);
      return success(res, result, '获取复购统计成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取复购统计失败', 500);
    }
  };
}
