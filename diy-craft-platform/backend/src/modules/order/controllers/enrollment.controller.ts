import { Request, Response, RequestHandler } from 'express';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { parsePagination, buildPaginationResult } from '../../../common/utils/pagination';
import { EnrollmentService, PaginatedEnrollments } from '../services/enrollment.service';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class EnrollmentController {
  private enrollmentService: EnrollmentService;

  constructor(dataSource: DataSource) {
    this.enrollmentService = new EnrollmentService(dataSource);
  }

  getMyEnrollments: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const { page, pageSize } = parsePagination(req.query);
      const result: PaginatedEnrollments = await this.enrollmentService.getUserEnrollments(userId, page, pageSize);
      const paginationResult = buildPaginationResult(
        result.enrollments,
        result.total,
        result.page,
        result.pageSize
      );
      return success(res, paginationResult, '获取报名列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取报名列表失败', 500);
    }
  };

  getEnrollmentById: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '报名ID不能为空');
      }
      const userId = req.user?.userId as unknown as string;
      const enrollment = await this.enrollmentService.getEnrollmentById(id);
      if (!enrollment) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '报名记录不存在');
      }
      if (enrollment.userId !== userId && req.user?.role !== 'ADMIN') {
        throw new BusinessException(ErrorCode.FORBIDDEN, '无权查看该报名记录');
      }
      return success(res, enrollment, '获取报名成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取报名失败', 500);
    }
  };

  getScheduleEnrollments: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { scheduleId } = req.params;
      if (!scheduleId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '排期ID不能为空');
      }
      const enrollments = await this.enrollmentService.getScheduleEnrollments(scheduleId);
      return success(res, enrollments, '获取排期报名列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取排期报名列表失败', 500);
    }
  };

  cancelEnrollment: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '报名ID不能为空');
      }
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const result = await this.enrollmentService.cancelEnrollment(id, userId);
      return success(res, result, '取消报名成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '取消报名失败', 500);
    }
  };

  checkEnrollment: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const { scheduleId } = req.params;
      if (!scheduleId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '排期ID不能为空');
      }
      const enrolled = await this.enrollmentService.checkEnrollment(userId, scheduleId);
      return success(res, { enrolled }, '查询报名状态成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '查询报名状态失败', 500);
    }
  };
}
