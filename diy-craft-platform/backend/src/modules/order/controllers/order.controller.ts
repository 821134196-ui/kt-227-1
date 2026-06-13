import { Request, Response, RequestHandler } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { parsePagination, buildPaginationResult } from '../../../common/utils/pagination';
import { OrderService, PaginatedOrders } from '../services/order.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { QueryOrderDto } from '../dto/query-order.dto';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class OrderController {
  private orderService: OrderService;

  constructor(dataSource: DataSource) {
    this.orderService = new OrderService(dataSource);
  }

  createOrder: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const dto = plainToInstance(CreateOrderDto, req.body);
      const errors = await validate(dto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints || {}).join(', '))
          .join('; ');
        throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages);
      }
      const order = await this.orderService.createOrder(userId, dto);
      return success(res, order, '创建订单成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '创建订单失败', 500);
    }
  };

  getOrderById: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单ID不能为空');
      }
      const userId = req.user?.userId as unknown as string;
      const order = await this.orderService.getOrderById(id);
      if (!order) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '订单不存在');
      }
      if (order.userId !== userId && req.user?.role !== 'ADMIN') {
        throw new BusinessException(ErrorCode.FORBIDDEN, '无权查看该订单');
      }
      return success(res, order, '获取订单成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取订单失败', 500);
    }
  };

  getMyOrders: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const { page, pageSize } = parsePagination(req.query);
      const query = plainToInstance(QueryOrderDto, req.query);
      const result: PaginatedOrders = await this.orderService.getUserOrders(userId, page, pageSize, query);
      const paginationResult = buildPaginationResult(
        result.orders,
        result.total,
        result.page,
        result.pageSize
      );
      return success(res, paginationResult, '获取订单列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取订单列表失败', 500);
    }
  };

  getAllOrders: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { page, pageSize } = parsePagination(req.query);
      const query = plainToInstance(QueryOrderDto, req.query);
      const result: PaginatedOrders = await this.orderService.getAllOrders(page, pageSize, query);
      const paginationResult = buildPaginationResult(
        result.orders,
        result.total,
        result.page,
        result.pageSize
      );
      return success(res, paginationResult, '获取订单列表成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取订单列表失败', 500);
    }
  };

  cancelOrder: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单ID不能为空');
      }
      const userId = req.user?.userId as unknown as string;
      if (!userId) {
        throw new BusinessException(ErrorCode.UNAUTHORIZED);
      }
      const result = await this.orderService.cancelOrder(id, userId);
      if (!result) {
        throw new BusinessException(ErrorCode.INTERNAL_ERROR, '取消订单失败');
      }
      return success(res, null, '取消订单成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '取消订单失败', 500);
    }
  };

  adminCancelOrder: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      if (!id) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单ID不能为空');
      }
      const result = await this.orderService.adminCancelOrder(id);
      if (!result) {
        throw new BusinessException(ErrorCode.INTERNAL_ERROR, '取消订单失败');
      }
      return success(res, null, '取消订单成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '取消订单失败', 500);
    }
  };
}
