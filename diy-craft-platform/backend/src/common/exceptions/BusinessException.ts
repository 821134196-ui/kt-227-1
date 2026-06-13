import { HttpException } from './HttpException';

export enum ErrorCode {
  PARAM_ERROR = 10001,
  UNAUTHORIZED = 20001,
  FORBIDDEN = 20002,
  RESOURCE_NOT_FOUND = 30001,
  INSUFFICIENT_STOCK = 40001,
  INSUFFICIENT_QUOTA = 40002,
  INTERNAL_ERROR = 50001,
  PAYMENT_FAILED = 60001,
}

export const ErrorMessage: Record<ErrorCode, string> = {
  [ErrorCode.PARAM_ERROR]: '参数错误',
  [ErrorCode.UNAUTHORIZED]: '未授权，请先登录',
  [ErrorCode.FORBIDDEN]: '无权限访问',
  [ErrorCode.RESOURCE_NOT_FOUND]: '资源不存在',
  [ErrorCode.INSUFFICIENT_STOCK]: '库存不足',
  [ErrorCode.INSUFFICIENT_QUOTA]: '配额不足',
  [ErrorCode.INTERNAL_ERROR]: '服务器内部错误',
  [ErrorCode.PAYMENT_FAILED]: '支付失败',
};

export class BusinessException extends HttpException {
  constructor(code: ErrorCode, message?: string) {
    const statusCode = BusinessException.getStatusCode(code);
    const errorMessage = message || ErrorMessage[code] || '业务异常';
    super(statusCode, errorMessage, code);
    Object.setPrototypeOf(this, BusinessException.prototype);
  }

  static getStatusCode(code: ErrorCode): number {
    const codeStr = code.toString();
    const prefix = parseInt(codeStr.charAt(0), 10);
    switch (prefix) {
      case 1:
        return 400;
      case 2:
        return code === ErrorCode.FORBIDDEN ? 403 : 401;
      case 3:
        return 404;
      case 4:
        return 409;
      case 5:
        return 500;
      case 6:
        return 402;
      default:
        return 400;
    }
  }
}
