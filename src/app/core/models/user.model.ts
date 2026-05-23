export interface User {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  role?: 'user' | 'admin';
  city: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'city'>;
}
