import { Request } from 'express';
import { createParamDecorator } from '../utils/decorator-utils';

export interface CurrentUserPayload {
  userId: string;
  role: string;
  [key: string]: unknown;
}

export const CurrentUser = createParamDecorator((req: Request) => {
  return (req as Request & { user?: CurrentUserPayload }).user;
});

export const CurrentUserId = createParamDecorator((req: Request) => {
  return (req as Request & { user?: CurrentUserPayload }).user?.userId;
});

export const CurrentUserRole = createParamDecorator((req: Request) => {
  return (req as Request & { user?: CurrentUserPayload }).user?.role;
});
