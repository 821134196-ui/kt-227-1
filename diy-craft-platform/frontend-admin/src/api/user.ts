import request from '../utils/request';
import { User, PaginationParams, PaginatedResponse } from '../types';

export interface QueryUserParams extends PaginationParams {
  role?: string;
  status?: string;
  keyword?: string;
}

export const getUserList = (params?: QueryUserParams) => {
  return request.get<any, PaginatedResponse<User>>('/admin/users', { params });
};

export const updateUserRole = (id: number, role: string) => {
  return request.put<any, User>(`/admin/users/${id}/role`, { role });
};

export const disableUser = (id: number) => {
  return request.post<any, void>(`/admin/users/${id}/disable`);
};

export const enableUser = (id: number) => {
  return request.post<any, void>(`/admin/users/${id}/enable`);
};
