import { Request, Response, NextFunction, RequestHandler } from 'express';
import { BusinessException, ErrorCode } from '../exceptions/BusinessException';
import { CurrentUserPayload } from '../decorators/current-user.decorator';

export const rolesMiddleware = (...roles: string[]): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as Request & { user?: CurrentUserPayload }).user;
    if (!user) {
      throw new BusinessException(ErrorCode.UNAUTHORIZED);
    }

    if (!roles.includes(user.role)) {
      throw new BusinessException(ErrorCode.FORBIDDEN, `需要以下角色之一: ${roles.join(', ')}`);
    }

    next();
  };
};
