import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoaderService } from '../services/loader.service';

export const loadingInterceptor: HttpInterceptorFn = (request, next) => {
  const loaderService = inject(LoaderService);
  loaderService.show();

  return next(request).pipe(finalize(() => loaderService.hide()));
};
