import { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../config';
import { BusinessException, ErrorCode } from '../exceptions/BusinessException';
import { CurrentUserPayload } from '../decorators/current-user.decorator';

export const authMiddleware: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new BusinessException(ErrorCode.UNAUTHORIZED);
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as CurrentUserPayload;
    (req as Request & { user?: CurrentUserPayload }).user = decoded;
    next();
  } catch (error) {
    throw new BusinessException(ErrorCode.UNAUTHORIZED, 'Token无效或已过期');
  }
};

export const optionalAuthMiddleware: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as CurrentUserPayload;
      (req as Request & { user?: CurrentUserPayload }).user = decoded;
    } catch (error) {
      // Token无效时不抛出错误，继续执行
    }
  }
  next();
};
