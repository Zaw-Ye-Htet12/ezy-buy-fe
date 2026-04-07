export interface User {
  id: string;
  email: string;
  phone?: string | null;
  fullName: string;
  role: 'customer' | 'staff' | 'admin';
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

export interface AuthResponse {
  user: User;
  tokens: Tokens;
  message: string;
}

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  lastPage: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginatedMeta;
}

export interface ApiError {
  message: string | string[];
  error: string;
  statusCode: number;
}
