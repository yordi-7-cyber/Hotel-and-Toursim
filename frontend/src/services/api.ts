import axios, { AxiosError } from 'axios';

// Get API base URL from environment, strip trailing slashes
const getApiBaseUrl = () => {
  // In production with Vercel services, use relative /api path
  // In development, use environment variable or default
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    // Production - same domain, use relative path
    return '/api';
  }
  // Development - use environment variable
  const baseUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api';
  return baseUrl.replace(/\/+$/, ''); // Remove trailing slashes
};

const API_BASE_URL = getApiBaseUrl();
const DEFAULT_TIMEOUT = 30000; // 30 seconds

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('haramaya-auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const requestUrl = error.config?.url ?? '';
    const isCredentialRequest = /\/auth\/(login|register)(?:\?|$)/.test(requestUrl);
    if (error.response?.status === 401 && !isCredentialRequest) {
      // Token expired or invalid
      localStorage.removeItem('haramaya-auth-token');
      localStorage.removeItem('haramaya-user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  message?: string; // For simple error responses
}

/**
 * Get a user-friendly error message from an error object
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    // Network errors
    if (error.code === 'ERR_NETWORK') {
      return 'Network error: Unable to connect to the server. Please check your internet connection.';
    }
    
    // Timeout errors
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return 'Request timeout: The server took too long to respond. Please try again.';
    }
    
    // CORS errors
    if (error.message.includes('CORS')) {
      return 'CORS error: Unable to access the server due to security restrictions.';
    }
    
    // HTTP status errors
    if (error.response) {
      const status = error.response.status;
      const apiError = error.response.data as ApiErrorResponse;
      
      // Try to get message from response
      const responseMessage = apiError?.error?.message || apiError?.message;
      
      switch (status) {
        case 400:
          return responseMessage || 'Bad request: The server could not understand the request.';
        case 401:
          return responseMessage || 'Unauthorized: Please log in to continue.';
        case 403:
          return responseMessage || 'Forbidden: You do not have permission to access this resource.';
        case 404:
          return responseMessage || 'Not found: The requested resource was not found.';
        case 500:
          return responseMessage || 'Server error: An internal server error occurred. Please try again later.';
        case 502:
          return 'Bad gateway: The server is temporarily unavailable.';
        case 503:
          return 'Service unavailable: The server is temporarily down for maintenance.';
        default:
          return responseMessage || `Server error (${status}): ${error.message}`;
      }
    }
    
    return error.message || 'An unexpected error occurred';
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}

/**
 * Create an AbortController for a request with timeout
 */
export function createRequestController(timeoutMs: number = DEFAULT_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timeoutId),
  };
}

/**
 * Safe JSON parse that returns null on error
 */
export function safeJsonParse<T = unknown>(json: string): T | null {
  try {
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}
