import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { DashboardService } from '../services/dashboard.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';
import { UserRole } from '../../user/entities/User';
import { Instructor } from '../../user/entities/Instructor';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class DashboardController {
  private dashboardService: DashboardService;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dashboardService = new DashboardService(dataSource);
    this.dataSource = dataSource;
  }

  private async getInstructorIdForLecturer(userId: string): Promise<string | undefined> {
    const instructorRepo = this.dataSource.getRepository(Instructor);
    const instructor = await instructorRepo.findOne({ where: { userId } });
    return instructor?.id;
  }

  getOverview: RequestHandler = async (req: AuthRequest, res: Response) => {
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

      const result = await this.dashboardService.getOverview(instructorId);
      return success(res, result, '获取仪表板概览成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取仪表板概览失败', 500);
    }
  };
}
