import request from '../utils/request';
import { User, LoginParams, RegisterParams } from '../types';

export const login = (data: LoginParams) => {
  return request.post<any, { token: string; user: User }>('/auth/login', data);
};

export const register = (data: RegisterParams) => {
  return request.post<any, User>('/auth/register', data);
};

export const getCurrentUser = () => {
  return request.get<any, User>('/auth/me');
};
