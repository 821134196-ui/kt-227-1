import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { HttpException } from '../exceptions/HttpException';
import { BusinessException, ErrorCode } from '../exceptions/BusinessException';
import { config } from '../../config';
import { error } from '../utils/response';

export const errorMiddleware: ErrorRequestHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof BusinessException) {
    return error(res, err.message, err.statusCode, { code: err.code });
  }

  if (err instanceof HttpException) {
    return error(res, err.message, err.statusCode, { code: err.code });
  }

  if (config.env === 'development') {
    console.error('Error:', err);
    const errorObj = err as Error;
    return error(res, errorObj.message || '服务器内部错误', 500, {
      stack: errorObj.stack,
    });
  }

  return error(res, '服务器内部错误', 500, { code: ErrorCode.INTERNAL_ERROR });
};

export const notFoundMiddleware = (req: Request, res: Response, next: NextFunction) => {
  throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND, `接口 ${req.method} ${req.path} 不存在`);
};
