import { Injectable, inject, signal } from '@angular/core';
import { map, switchMap, tap } from 'rxjs';
import { BackendBooking, BookingDraft, HoldSeatsResponse, PaymentOrderResponse } from '../models/booking.model';
import { BackendSeat } from '../models/theatre.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly apiService = inject(ApiService);
  private readonly draft = signal<BookingDraft | null>(null);
  private readonly lastConfirmedBooking = signal<BackendBooking | null>(null);

  currentDraft = this.draft.asReadonly();
  confirmedBooking = this.lastConfirmedBooking.asReadonly();

  setDraft(draft: BookingDraft): void {
    this.draft.set(draft);
  }

  getSeatMap(showId: string) {
    return this.apiService.get<BackendSeat[]>(`/api/shows/${showId}/seats`);
  }

  holdSeats(showId: string, seats: string[]) {
    return this.apiService.post<HoldSeatsResponse>('/api/bookings/hold', { showId, seats }).pipe(
      tap((response) => {
        const draft = this.draft();
        if (draft) {
          this.draft.set({
            ...draft,
            bookingId: response.booking._id,
            amount: response.booking.amount,
            convenienceFee: response.booking.convenienceFee,
            totalAmount: response.booking.totalAmount,
            expiresAt: response.expiresAt,
          });
        }
      }),
    );
  }

  payBooking(bookingId: string) {
    return this.apiService.post<PaymentOrderResponse>('/api/payments/create-order', { bookingId }).pipe(
      switchMap((order) => this.apiService.post<BackendBooking>('/api/payments/verify', order.dummySuccessPayload)),
      tap((booking) => {
        this.lastConfirmedBooking.set(booking);
        this.draft.set(null);
      }),
    );
  }

  getMyBookings() {
    return this.apiService.get<BackendBooking[]>('/api/bookings/my');
  }

  getLatestConfirmedBooking() {
    return this.getMyBookings().pipe(
      map((bookings) => bookings.find((booking) => booking.status === 'confirmed') ?? bookings[0] ?? null),
    );
  }
}
