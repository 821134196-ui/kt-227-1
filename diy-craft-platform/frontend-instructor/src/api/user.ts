import request from '../utils/request';
import { User } from '../types';

export const getInstructorProfile = () => {
  return request.get<any, User>('/instructor/profile');
};

export const updateInstructorProfile = (data: Partial<User>) => {
  return request.put<any, User>('/instructor/profile', data);
};

export const getInstructorStats = () => {
  return request.get<any, {
    courseCount: number;
    totalEnrollments: number;
    totalRevenue: number;
    monthlyRevenue: { month: string; amount: number }[];
  }>('/instructor/stats');
};
