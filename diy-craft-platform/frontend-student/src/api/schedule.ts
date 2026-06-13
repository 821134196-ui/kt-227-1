import request from '../utils/request';
import { CourseSchedule, PaginationParams, PaginatedResponse } from '../types';

export interface QueryScheduleParams extends PaginationParams {
  courseId?: number;
  startDate?: string;
  endDate?: string;
}

export const getScheduleList = (params?: QueryScheduleParams) => {
  return request.get<any, PaginatedResponse<CourseSchedule>>('/schedules', { params });
};

export const getScheduleByCourse = (courseId: number) => {
  return request.get<any, CourseSchedule[]>(`/courses/${courseId}/schedules`);
};

export const getScheduleDetail = (id: number) => {
  return request.get<any, CourseSchedule>(`/schedules/${id}`);
};
