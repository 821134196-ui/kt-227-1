import request from '../utils/request';
import { CourseSchedule, Classroom, PaginationParams, PaginatedResponse } from '../types';

export const getScheduleList = (params?: PaginationParams) => {
  return request.get<any, PaginatedResponse<CourseSchedule>>('/admin/schedules', { params });
};

export const getClassroomList = () => {
  return request.get<any, Classroom[]>('/admin/classrooms');
};

export const createClassroom = (data: Partial<Classroom>) => {
  return request.post<any, Classroom>('/admin/classrooms', data);
};

export const updateClassroom = (id: number, data: Partial<Classroom>) => {
  return request.put<any, Classroom>(`/admin/classrooms/${id}`, data);
};

export const deleteClassroom = (id: number) => {
  return request.delete<any, void>(`/admin/classrooms/${id}`);
};
