import { api, ApiResponse } from './api';

export interface User {
  userId: string;
  email: string;
  displayName: string;
  accountStatus: string;
  verificationStatus: string;
  roles: string[];
}

export interface AuthTokens {
  accessToken: string;
  user: User;
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthTokens> {
    const { data } = await api.post<ApiResponse<AuthTokens>>('/auth/register', input);
    if (!data.data) throw new Error('Invalid response');
    
    // Store token and user
    localStorage.setItem('haramaya-auth-token', data.data.accessToken);
    localStorage.setItem('haramaya-user', JSON.stringify(data.data.user));
    
    return data.data;
  },

  async login(input: LoginInput): Promise<AuthTokens> {
    const { data } = await api.post<ApiResponse<AuthTokens>>('/auth/login', {
      ...input,
      email: input.email.trim().toLowerCase(),
    });
    if (!data.data) throw new Error('Invalid response');
    return data.data;
  },

  storeSession(tokens: AuthTokens): void {
    localStorage.setItem('haramaya-auth-token', tokens.accessToken);
    localStorage.setItem('haramaya-user', JSON.stringify(tokens.user));
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('haramaya-auth-token');
      localStorage.removeItem('haramaya-user');
    }
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    if (!data.data) throw new Error('Invalid response');
    
    // Update stored user
    localStorage.setItem('haramaya-user', JSON.stringify(data.data));
    
    return data.data;
  },

  getStoredUser(): User | null {
    try {
      const stored = localStorage.getItem('haramaya-user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  hasToken(): boolean {
    return !!localStorage.getItem('haramaya-auth-token');
  },
};
