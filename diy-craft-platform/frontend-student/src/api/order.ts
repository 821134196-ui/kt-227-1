import request from '../utils/request';
import { Order, Enrollment, PaginationParams, PaginatedResponse } from '../types';

export interface CreateOrderParams {
  courseId?: number;
  scheduleId?: number;
  materialPackageId?: number;
  skuId?: number;
  quantity?: number;
  paymentMethod: string;
}

export const createOrder = (data: CreateOrderParams) => {
  return request.post<any, Order>('/orders', data);
};

export const getOrderList = (params?: PaginationParams) => {
  return request.get<any, PaginatedResponse<Order>>('/orders', { params });
};

export const getOrderDetail = (id: number) => {
  return request.get<any, Order>(`/orders/${id}`);
};

export const payOrder = (id: number, paymentMethod: string) => {
  return request.post<any, Order>(`/orders/${id}/pay`, { paymentMethod });
};

export const cancelOrder = (id: number) => {
  return request.post<any, void>(`/orders/${id}/cancel`);
};

export const getMyEnrollments = (params?: PaginationParams) => {
  return request.get<any, PaginatedResponse<Enrollment>>('/enrollments', { params });
};
