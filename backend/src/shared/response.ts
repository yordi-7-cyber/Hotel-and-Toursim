export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
  };
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function successResponse<T>(data: T, meta?: ApiResponse['meta']): ApiResponse<T> {
  return {
    success: true,
    data,
    ...(meta && { meta }),
  };
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiResponse {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export function parsePagination(
  page?: string | number,
  pageSize?: string | number
): PaginationParams {
  const parsedPage = Math.max(1, parseInt(String(page || 1), 10));
  const parsedSize = Math.min(100, Math.max(1, parseInt(String(pageSize || 20), 10)));
  
  return {
    page: parsedPage,
    pageSize: parsedSize,
  };
}

export function calculatePagination(total: number, page: number, pageSize: number) {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}
