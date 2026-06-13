import request from '../utils/request';
import { User } from '../types';

export const getUserProfile = () => {
  return request.get<any, User>('/user/profile');
};

export const updateUserProfile = (data: Partial<User>) => {
  return request.put<any, User>('/user/profile', data);
};

export const changePassword = (data: { oldPassword: string; newPassword: string }) => {
  return request.post<any, void>('/user/password', data);
};
