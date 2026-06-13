import request from '../utils/request';
import { Course, CourseCategory, PaginationParams, PaginatedResponse } from '../types';

export interface QueryCourseParams extends PaginationParams {
  categoryId?: number;
  difficulty?: string;
  keyword?: string;
  status?: string;
}

export const getCourseList = (params?: QueryCourseParams) => {
  return request.get<any, PaginatedResponse<Course>>('/courses', { params });
};

export const getCourseDetail = (id: number) => {
  return request.get<any, Course>(`/courses/${id}`);
};

export const getCourseCategories = () => {
  return request.get<any, CourseCategory[]>('/categories');
};

export const getHotCourses = (limit = 6) => {
  return request.get<any, Course[]>('/courses/hot', { params: { limit } });
};
