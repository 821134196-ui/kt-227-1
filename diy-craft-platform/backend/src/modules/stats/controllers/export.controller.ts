import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { ExportService, ExportType } from '../services/export.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';
import { UserRole } from '../../user/entities/User';
import { Instructor } from '../../user/entities/Instructor';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

const VALID_EXPORT_TYPES: ExportType[] = [
  'course-occupancy',
  'popular-courses',
  'category-courses',
  'repurchase',
  'material-sales',
  'low-stock',
  'revenue-trend',
  'instructor-revenue',
  'new-users',
  'user-roles',
  'user-activity',
];

export class ExportController {
  private exportService: ExportService;
  private dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.exportService = new ExportService(dataSource);
    this.dataSource = dataSource;
  }

  private async getInstructorIdForLecturer(userId: string): Promise<string | undefined> {
    const instructorRepo = this.dataSource.getRepository(Instructor);
    const instructor = await instructorRepo.findOne({ where: { userId } });
    return instructor?.id;
  }

  exportData: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const type = req.query.type as ExportType;
      if (!type || !VALID_EXPORT_TYPES.includes(type)) {
        throw new BusinessException(
          ErrorCode.PARAM_ERROR,
          `导出类型无效，可选值: ${VALID_EXPORT_TYPES.join(', ')}`
        );
      }

      const userRole = req.user?.role as string;
      const userId = req.user?.userId as unknown as string;

      let instructorId: string | undefined;
      if (userRole === UserRole.LECTURER) {
        if (!userId) {
          throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        instructorId = await this.getInstructorIdForLecturer(userId);
      }

      const { filename, content } = await this.exportService.exportData(type, instructorId);

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(filename)}"`
      );
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Pragma', 'no-cache');

      return res.send(content);
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '导出数据失败', 500);
    }
  };
}
