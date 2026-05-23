import { Injectable, inject, signal } from '@angular/core';
import { map, tap } from 'rxjs';
import { DEFAULT_CITY } from '../constants/app.constants';
import { AuthResponse, User } from '../models/user.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiService = inject(ApiService);
  private readonly user = signal<User | null>(this.getStoredUser());

  currentUser = this.user.asReadonly();

  isLoggedIn(): boolean {
    return Boolean(this.user());
  }

  login(emailOrMobile: string, password: string) {
    return this.apiService.post<AuthResponse>('/api/auth/login', { emailOrMobile, password }).pipe(
      tap((response) => {
        const user = { ...response.user, city: DEFAULT_CITY };
        localStorage.setItem('auth_token', response.token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        this.user.set(user);
      }),
      map((response) => response.user),
    );
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    this.user.set(null);
  }

  private getStoredUser(): User | null {
    const storedUser = localStorage.getItem('auth_user');

    if (!storedUser) {
      return null;
    }

    return JSON.parse(storedUser) as User;
  }
}
