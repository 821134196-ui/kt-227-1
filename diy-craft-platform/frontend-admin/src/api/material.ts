import request from '../utils/request';
import { MaterialPackage, MaterialSKU, PaginationParams, PaginatedResponse } from '../types';

export interface QueryMaterialParams extends PaginationParams {
  status?: string;
  keyword?: string;
}

export const getMaterialList = (params?: QueryMaterialParams) => {
  return request.get<any, PaginatedResponse<MaterialPackage>>('/admin/materials', { params });
};

export const createMaterial = (data: Partial<MaterialPackage>) => {
  return request.post<any, MaterialPackage>('/admin/materials', data);
};

export const updateMaterial = (id: number, data: Partial<MaterialPackage>) => {
  return request.put<any, MaterialPackage>(`/admin/materials/${id}`, data);
};

export const getSkuList = (packageId: number) => {
  return request.get<any, MaterialSKU[]>(`/admin/materials/${packageId}/skus`);
};

export const createSku = (packageId: number, data: Partial<MaterialSKU>) => {
  return request.post<any, MaterialSKU>(`/admin/materials/${packageId}/skus`, data);
};

export const updateSku = (id: number, data: Partial<MaterialSKU>) => {
  return request.put<any, MaterialSKU>(`/admin/materials/skus/${id}`, data);
};

export const adjustStock = (skuId: number, quantity: number, reason: string) => {
  return request.post<any, void>(`/admin/materials/skus/${skuId}/stock`, { quantity, reason });
};
