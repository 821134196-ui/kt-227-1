import request from '../utils/request';
import { Artwork, Comment, Tag, PaginationParams, PaginatedResponse } from '../types';

export interface QueryArtworkParams extends PaginationParams {
  userId?: number;
  courseId?: number;
  tagId?: number;
  status?: string;
}

export const uploadArtwork = (data: FormData) => {
  return request.post<any, Artwork>('/artworks', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const getArtworkList = (params?: QueryArtworkParams) => {
  return request.get<any, PaginatedResponse<Artwork>>('/artworks', { params });
};

export const getArtworkDetail = (id: number) => {
  return request.get<any, Artwork>(`/artworks/${id}`);
};

export const likeArtwork = (id: number) => {
  return request.post<any, void>(`/artworks/${id}/like`);
};

export const getArtworkComments = (artworkId: number) => {
  return request.get<any, Comment[]>(`/artworks/${artworkId}/comments`);
};

export const addArtworkComment = (artworkId: number, content: string) => {
  return request.post<any, Comment>(`/artworks/${artworkId}/comments`, { content });
};

export const getTags = () => {
  return request.get<any, Tag[]>('/tags');
};
