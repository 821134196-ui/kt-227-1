import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { RevenueStatsService, RevenueTrendGranularity } from '../services/revenue-stats.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';
import { UserRole } from '../../user/entities/User';
import { Instructor } from '../../user/entities/Instructor';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class RevenueStatsController {
  private revenueStatsService: RevenueStatsService;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.revenueStatsService = new RevenueStatsService(dataSource);
    this.dataSource = dataSource;
  }

  private async getInstructorIdForLecturer(userId: string): Promise<string | undefined> {
    const instructorRepo = this.dataSource.getRepository(Instructor);
    const instructor = await instructorRepo.findOne({ where: { userId } });
    return instructor?.id;
  }

  getRevenueTrend: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const granularity = (req.query.granularity as RevenueTrendGranularity) || 'day';
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;

      const userRole = req.user?.role as string;
      const userId = req.user?.userId as unknown as string;

      let instructorId: string | undefined;
      if (userRole === UserRole.LECTURER) {
        if (!userId) {
          throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        instructorId = await this.getInstructorIdForLecturer(userId);
      }

      const result = await this.revenueStatsService.getRevenueTrend(
        granularity,
        startDate,
        endDate,
        instructorId
      );
      return success(res, result, '获取收入趋势成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取收入趋势失败', 500);
    }
  };

  getRevenueDistribution: RequestHandler = async (req: AuthRequest, res: Response) => {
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

      const result = await this.revenueStatsService.getRevenueDistribution(instructorId);
      return success(res, result, '获取收入占比成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取收入占比失败', 500);
    }
  };

  getInstructorRevenue: RequestHandler = async (req: AuthRequest, res: Response) => {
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

      const result = await this.revenueStatsService.getInstructorRevenue(instructorId);
      return success(res, result, '获取各讲师收入统计成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取各讲师收入统计失败', 500);
    }
  };
}
