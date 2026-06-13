import request from '../utils/request';
import { MaterialPackage, PaginationParams, PaginatedResponse } from '../types';

export interface QueryMaterialParams extends PaginationParams {
  category?: string;
  keyword?: string;
}

export const getMaterialList = (params?: QueryMaterialParams) => {
  return request.get<any, PaginatedResponse<MaterialPackage>>('/materials', { params });
};

export const getMaterialDetail = (id: number) => {
  return request.get<any, MaterialPackage>(`/materials/${id}`);
};

export const getRecommendedMaterials = (limit = 6) => {
  return request.get<any, MaterialPackage[]>('/materials/recommended', { params: { limit } });
};
