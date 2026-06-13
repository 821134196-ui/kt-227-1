import request from '../utils/request';
import { Course, CourseCategory, PaginationParams, PaginatedResponse } from '../types';

export interface QueryCourseParams extends PaginationParams {
  categoryId?: number;
  status?: string;
  keyword?: string;
}

export const getCourseList = (params?: QueryCourseParams) => {
  return request.get<any, PaginatedResponse<Course>>('/admin/courses', { params });
};

export const getCategoryList = () => {
  return request.get<any, CourseCategory[]>('/admin/categories');
};

export const createCategory = (data: Partial<CourseCategory>) => {
  return request.post<any, CourseCategory>('/admin/categories', data);
};

export const updateCategory = (id: number, data: Partial<CourseCategory>) => {
  return request.put<any, CourseCategory>(`/admin/categories/${id}`, data);
};

export const deleteCategory = (id: number) => {
  return request.delete<any, void>(`/admin/categories/${id}`);
};

export const updateCourseStatus = (id: number, status: string) => {
  return request.post<any, void>(`/admin/courses/${id}/status`, { status });
};
