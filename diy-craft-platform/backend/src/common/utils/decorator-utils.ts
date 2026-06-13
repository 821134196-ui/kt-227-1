import { Request, Response, NextFunction, RequestHandler } from 'express';

export type ParamDecoratorFn = (req: Request) => unknown;

export interface DecoratedHandler extends RequestHandler {
  __paramDecorators?: Record<number, ParamDecoratorFn>;
}

export const createParamDecorator = (fn: ParamDecoratorFn) => {
  return (target: unknown, key: string, index: number) => {
    const targetObj = target as { __paramDecorators?: Record<string, Record<number, ParamDecoratorFn>> };
    if (!targetObj.__paramDecorators) {
      targetObj.__paramDecorators = {};
    }
    if (!targetObj.__paramDecorators[key]) {
      targetObj.__paramDecorators[key] = {} as Record<number, ParamDecoratorFn>;
    }
    targetObj.__paramDecorators[key][index] = fn;
  };
};

export const applyDecorators = (handler: DecoratedHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    const args: unknown[] = [];
    const decorators = handler.__paramDecorators;
    if (decorators) {
      const paramCount = handler.length;
      for (let i = 0; i < paramCount; i++) {
        if (decorators[i]) {
          args.push(decorators[i](req));
        } else {
          args.push(undefined);
        }
      }
    }
    return handler.apply(null, [...args, req, res, next] as unknown as Parameters<RequestHandler>);
  };
};
