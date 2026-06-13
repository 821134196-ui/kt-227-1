import request from '../utils/request';
import { Artwork, PaginationParams, PaginatedResponse, Review } from '../types';

export const getPendingArtworks = (params?: PaginationParams) => {
  return request.get<any, PaginatedResponse<Artwork>>('/instructor/artworks/pending', { params });
};

export const reviewArtwork = (id: number, data: { status: 'approved' | 'rejected'; reviewComment?: string }) => {
  return request.post<any, void>(`/instructor/artworks/${id}/review`, data);
};

export const getCourseReviews = (courseId?: number) => {
  return request.get<any, Review[]>('/instructor/reviews', { params: { courseId } });
};
