import request from '../utils/request';
import { Course, PaginationParams, PaginatedResponse } from '../types';

export interface CreateCourseParams {
  title: string;
  description?: string;
  categoryId?: number;
  difficulty: string;
  price: number;
  duration?: number;
  coverImage?: string;
}

export const getMyCourses = (params?: PaginationParams) => {
  return request.get<any, PaginatedResponse<Course>>('/instructor/courses', { params });
};

export const createCourse = (data: CreateCourseParams) => {
  return request.post<any, Course>('/instructor/courses', data);
};

export const updateCourse = (id: number, data: Partial<Course>) => {
  return request.put<any, Course>(`/instructor/courses/${id}`, data);
};

export const publishCourse = (id: number) => {
  return request.post<any, void>(`/instructor/courses/${id}/publish`);
};

export const offlineCourse = (id: number) => {
  return request.post<any, void>(`/instructor/courses/${id}/offline`);
};
