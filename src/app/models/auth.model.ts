export interface BaseResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface User {
  id: number;
  email: string;
}

export interface AuthData {
  token: string;
  user: User;
}

export interface AuthResponse extends BaseResponse<AuthData> {}
