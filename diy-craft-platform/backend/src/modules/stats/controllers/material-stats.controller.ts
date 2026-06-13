import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { MaterialStatsService } from '../services/material-stats.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';
import { UserRole } from '../../user/entities/User';
import { Instructor } from '../../user/entities/Instructor';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class MaterialStatsController {
  private materialStatsService: MaterialStatsService;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.materialStatsService = new MaterialStatsService(dataSource);
    this.dataSource = dataSource;
  }

  private async getInstructorIdForLecturer(userId: string): Promise<string | undefined> {
    const instructorRepo = this.dataSource.getRepository(Instructor);
    const instructor = await instructorRepo.findOne({ where: { userId } });
    return instructor?.id;
  }

  getMaterialSalesRank: RequestHandler = async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const result = await this.materialStatsService.getMaterialSalesRank(limit);
      return success(res, result, '获取材料包销量排行成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取材料包销量排行失败', 500);
    }
  };

  getCourseMaterialSales: RequestHandler = async (req: AuthRequest, res: Response) => {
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

      const result = await this.materialStatsService.getCourseMaterialSales(instructorId);
      return success(res, result, '获取关联课程材料包销量成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取关联课程材料包销量失败', 500);
    }
  };

  getLowStockMaterials: RequestHandler = async (req: Request, res: Response) => {
    try {
      const result = await this.materialStatsService.getLowStockMaterials();
      return success(res, result, '获取库存预警材料包列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取库存预警材料包列表失败', 500);
    }
  };
}
