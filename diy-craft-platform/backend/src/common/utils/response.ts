import { Response } from 'express';

export const success = <T>(res: Response, data: T, message = 'success', code = 200) => {
  return res.status(code).json({
    code,
    message,
    data,
    timestamp: Date.now(),
  });
};

export const error = (res: Response, message: string, code = 500, data: unknown = null) => {
  return res.status(code).json({
    code,
    message,
    data,
    timestamp: Date.now(),
  });
};
