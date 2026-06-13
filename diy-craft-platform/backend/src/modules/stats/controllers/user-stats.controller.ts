import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { UserStatsService } from '../services/user-stats.service';

export class UserStatsController {
  private userStatsService: UserStatsService;

  constructor(dataSource: DataSource) {
    this.userStatsService = new UserStatsService(dataSource);
  }

  getNewUserTrend: RequestHandler = async (req: Request, res: Response) => {
    try {
      const granularity = (req.query.granularity as 'day' | 'week' | 'month') || 'day';
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;

      const result = await this.userStatsService.getNewUserTrend(
        granularity,
        startDate,
        endDate
      );
      return success(res, result, '获取新增用户趋势成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取新增用户趋势失败', 500);
    }
  };

  getUserRoleDistribution: RequestHandler = async (req: Request, res: Response) => {
    try {
      const result = await this.userStatsService.getUserRoleDistribution();
      return success(res, result, '获取用户角色分布成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取用户角色分布失败', 500);
    }
  };

  getUserActivityStats: RequestHandler = async (req: Request, res: Response) => {
    try {
      const days = parseInt(req.query.days as string, 10) || 30;
      const result = await this.userStatsService.getUserActivityStats(days);
      return success(res, result, '获取用户活跃度统计成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取用户活跃度统计失败', 500);
    }
  };
}
