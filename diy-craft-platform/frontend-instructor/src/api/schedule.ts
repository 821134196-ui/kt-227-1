import request from '../utils/request';
import { CourseSchedule, PaginationParams, PaginatedResponse } from '../types';

export interface CreateScheduleParams {
  courseId: number;
  classroomId: number;
  startTime: string;
  endTime: string;
  capacity: number;
}

export const getSchedules = (params?: PaginationParams & { courseId?: number }) => {
  return request.get<any, PaginatedResponse<CourseSchedule>>('/instructor/schedules', { params });
};

export const createSchedule = (data: CreateScheduleParams) => {
  return request.post<any, CourseSchedule>('/instructor/schedules', data);
};

export const updateSchedule = (id: number, data: Partial<CourseSchedule>) => {
  return request.put<any, CourseSchedule>(`/instructor/schedules/${id}`, data);
};

export const cancelSchedule = (id: number) => {
  return request.post<any, void>(`/instructor/schedules/${id}/cancel`);
};
