import { Request, Response, RequestHandler } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { success, error } from '../../../common/utils/response';
import { BusinessException, ErrorCode } from '../../../common/exceptions/BusinessException';
import { PaymentService } from '../services/payment.service';
import { PaymentCallbackDto } from '../dto/payment-callback.dto';
import { PaymentMethod } from '../entities/Order';
import { CurrentUserPayload } from '../../../common/decorators/current-user.decorator';

interface AuthRequest extends Request {
  user?: CurrentUserPayload;
}

export class PaymentController {
  private paymentService: PaymentService;

  constructor(dataSource: DataSource) {
    this.paymentService = new PaymentService(dataSource);
  }

  createPayment: RequestHandler = async (req: AuthRequest, res: Response) => {
    try {
      const { orderId } = req.params;
      if (!orderId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单ID不能为空');
      }
      const { paymentMethod } = req.body as { paymentMethod?: string };
      if (!paymentMethod || !Object.values(PaymentMethod).includes(paymentMethod as PaymentMethod)) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '支付方式不正确');
      }
      const result = await this.paymentService.createPayment(orderId, paymentMethod);
      return success(res, result, '创建支付成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '创建支付失败', 500);
    }
  };

  sandboxPay: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { paymentNo } = req.params;
      if (!paymentNo) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '支付单号不能为空');
      }
      const result = await this.paymentService.processSandboxPayment(paymentNo);
      if (!result.success) {
        throw new BusinessException(ErrorCode.PAYMENT_FAILED, '支付失败');
      }
      return success(res, result, '支付成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '支付失败', 500);
    }
  };

  paymentCallback: RequestHandler = async (req: Request, res: Response) => {
    try {
      const dto = plainToInstance(PaymentCallbackDto, req.body);
      const errors = await validate(dto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints || {}).join(', '))
          .join('; ');
        throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages);
      }
      const result = await this.paymentService.handlePaymentSuccess(dto);
      return success(res, result, '支付回调处理成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '支付回调处理失败', 500);
    }
  };

  getPaymentByNo: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { paymentNo } = req.params;
      if (!paymentNo) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '支付单号不能为空');
      }
      const payment = await this.paymentService.getPaymentByNo(paymentNo);
      if (!payment) {
        throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, '支付记录不存在');
      }
      return success(res, payment, '获取支付记录成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取支付记录失败', 500);
    }
  };

  getOrderPayments: RequestHandler = async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      if (!orderId) {
        throw new BusinessException(ErrorCode.PARAM_ERROR, '订单ID不能为空');
      }
      const payments = await this.paymentService.getOrderPayments(orderId);
      return success(res, payments, '获取订单支付记录成功');
    } catch (err) {
      if (err instanceof BusinessException) {
        return error(res, err.message, err.statusCode, { errorCode: err.code });
      }
      return error(res, '获取订单支付记录失败', 500);
    }
  };
}
