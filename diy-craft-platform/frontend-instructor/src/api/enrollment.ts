import request from '../utils/request';
import { Enrollment, PaginationParams, PaginatedResponse } from '../types';

export const getEnrollments = (params?: PaginationParams & { courseId?: number; scheduleId?: number }) => {
  return request.get<any, PaginatedResponse<Enrollment>>('/instructor/enrollments', { params });
};

export const markEnrollmentComplete = (id: number) => {
  return request.post<any, void>(`/instructor/enrollments/${id}/complete`);
};
