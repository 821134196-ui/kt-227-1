import request from '../utils/request';
import { Artwork, Tag, PaginationParams, PaginatedResponse } from '../types';

export interface QueryArtworkParams extends PaginationParams {
  status?: string;
}

export const getArtworkList = (params?: QueryArtworkParams) => {
  return request.get<any, PaginatedResponse<Artwork>>('/admin/artworks', { params });
};

export const updateArtworkStatus = (id: number, status: string) => {
  return request.post<any, void>(`/admin/artworks/${id}/status`, { status });
};

export const deleteArtwork = (id: number) => {
  return request.delete<any, void>(`/admin/artworks/${id}`);
};

export const getTagList = () => {
  return request.get<any, Tag[]>('/admin/tags');
};

export const createTag = (data: Partial<Tag>) => {
  return request.post<any, Tag>('/admin/tags', data);
};

export const updateTag = (id: number, data: Partial<Tag>) => {
  return request.put<any, Tag>(`/admin/tags/${id}`, data);
};

export const deleteTag = (id: number) => {
  return request.delete<any, void>(`/admin/tags/${id}`);
};
