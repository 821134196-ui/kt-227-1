import { Request, Response, NextFunction, RequestHandler } from 'express';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { BusinessException, ErrorCode } from '../exceptions/BusinessException';

export const validationMiddleware = <T extends object>(dtoClass: new () => T): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const dto = plainToInstance(dtoClass, req.body);
    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: false,
    });

    if (errors.length > 0) {
      const errorMessages = errors.map((error: ValidationError) => {
        const constraints = error.constraints;
        if (constraints) {
          return Object.values(constraints).join(', ');
        }
        return `${error.property} 验证失败`;
      });
      throw new BusinessException(ErrorCode.PARAM_ERROR, errorMessages.join('; '));
    }

    req.body = dto;
    next();
  };
};
