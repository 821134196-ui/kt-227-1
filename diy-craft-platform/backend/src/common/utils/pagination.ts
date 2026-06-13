export interface PaginationQuery {
  page?: string;
  pageSize?: string;
}

export interface PaginationResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const parsePagination = (query: PaginationQuery) => {
  const page = Math.max(1, parseInt(query.page || '', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize || '', 10) || 10));
  return { page, pageSize };
};

export const buildPaginationResult = <T>(items: T[], total: number, page: number, pageSize: number): PaginationResult<T> => {
  const totalPages = Math.ceil(total / pageSize);
  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const getSkipAndTake = (page: number, pageSize: number) => {
  return {
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
};
