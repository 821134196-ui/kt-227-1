import request from '../utils/request';
import { Order, PaginationParams, PaginatedResponse } from '../types';

export interface QueryOrderParams extends PaginationParams {
  status?: string;
  orderNo?: string;
}

export const getOrderList = (params?: QueryOrderParams) => {
  return request.get<any, PaginatedResponse<Order>>('/admin/orders', { params });
};

export const getOrderDetail = (id: number) => {
  return request.get<any, Order>(`/admin/orders/${id}`);
};

export const approveRefund = (id: number) => {
  return request.post<any, void>(`/admin/orders/${id}/refund/approve`);
};

export const rejectRefund = (id: number, reason: string) => {
  return request.post<any, void>(`/admin/orders/${id}/refund/reject`, { reason });
};
