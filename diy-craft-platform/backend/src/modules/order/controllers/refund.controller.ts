import { Request, Response, RequestHandler } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { parsePagination, buildPaginationResult } from '../../../common/utils/pagination';
import { RefundService, PaginatedRefunds } from '../services/refund.service';
import { CreateRefundDto } from '../dto/create-refund.dto';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class RefundController {
  private refundService: RefundService;

  constructor(dataSource: DataSource) {
    this.refundService = new RefundService(dataSource);
  }

  createRefund: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const dto = plainToInstance(CreateRefundDto, req.body);
      const errors = await validate(dto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints || {}).join(', '))
          .join('; ');
        throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages);
      }
      const refund = await this.refundService.createRefund(userId, dto);
      return success(res, refund, '申请退款成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '申请退款失败', 500);
    }
  };

  approveRefund: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '退款ID不能为空');
      }
      const refund = await this.refundService.approveRefund(id);
      return success(res, refund, '退款审核通过');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '退款审核失败', 500);
    }
  };

  rejectRefund: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '退款ID不能为空');
      }
      const { reason } = req.body as { reason?: string };
      const refund = await this.refundService.rejectRefund(id, reason);
      return success(res, refund, '退款已拒绝');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '拒绝退款失败', 500);
    }
  };

  getRefundById: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '退款ID不能为空');
      }
      const refund = await this.refundService.getRefundById(id);
      if (!refund) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '退款记录不存在');
      }
      return success(res, refund, '获取退款记录成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取退款记录失败', 500);
    }
  };

  getMyRefunds: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const { page, pageSize } = parsePagination(req.query);
      const result: PaginatedRefunds = await this.refundService.getUserRefunds(userId, page, pageSize);
      const paginationResult = buildPaginationResult(
        result.refunds,
        result.total,
        result.page,
        result.pageSize
      );
      return success(res, paginationResult, '获取退款列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取退款列表失败', 500);
    }
  };

  getOrderRefunds: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      if (!orderId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单ID不能为空');
      }
      const refunds = await this.refundService.getOrderRefunds(orderId);
      return success(res, refunds, '获取订单退款记录成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取订单退款记录失败', 500);
    }
  };
}
