import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';

interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  get<T>(url: string, params?: Record<string, string | number | boolean | undefined | null>) {
    return this.http
      .get<ApiResponse<T>>(url, { params: this.cleanParams(params) })
      .pipe(map((response) => response.data));
  }

  post<T>(url: string, body: unknown) {
    return this.http.post<ApiResponse<T>>(url, body).pipe(map((response) => response.data));
  }

  private cleanParams(params?: Record<string, string | number | boolean | undefined | null>) {
    return Object.fromEntries(
      Object.entries(params ?? {}).filter(([, value]) => value !== undefined && value !== null && value !== ''),
    ) as Record<string, string | number | boolean>;
  }
}
