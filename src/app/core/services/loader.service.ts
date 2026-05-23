import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  private readonly activeRequests = signal(0);
  isLoading = signal(false);

  show(): void {
    this.activeRequests.update((count) => count + 1);
    this.isLoading.set(true);
  }

  hide(): void {
    this.activeRequests.update((count) => Math.max(0, count - 1));
    this.isLoading.set(this.activeRequests() > 0);
  }
}
