import { Injectable, inject, signal } from '@angular/core';
import { catchError, map, switchMap, tap, throwError } from 'rxjs';
import {
  BackendBooking,
  BookingDraft,
  HoldSeatsResponse,
  PaymentOrderResponse,
  PaymentVerifyPayload,
} from '../models/booking.model';
import { BackendSeat } from '../models/theatre.model';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { RazorpayService } from './razorpay.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly apiService = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly razorpayService = inject(RazorpayService);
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
      switchMap((order) =>
        this.razorpayService
          .openCheckout({
            key: order.checkout.key,
            amount: order.checkout.amount,
            currency: order.checkout.currency,
            orderId: order.checkout.orderId,
            name: order.checkout.name,
            description: order.checkout.description,
            prefill: this.buildPrefill(),
          })
          .pipe(
            map(
              (response): PaymentVerifyPayload => ({
                providerOrderId: response.razorpay_order_id,
                providerPaymentId: response.razorpay_payment_id,
                providerSignature: response.razorpay_signature,
              }),
            ),
            catchError((error) =>
              this.apiService.post('/api/payments/fail', { providerOrderId: order.checkout.orderId }).pipe(
                tap(() => this.draft.set(null)),
                switchMap(() => throwError(() => error)),
              ),
            ),
            switchMap((payload) => this.apiService.post<BackendBooking>('/api/payments/verify', payload)),
          ),
      ),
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

  private buildPrefill() {
    const user = this.authService.currentUser();
    if (!user) {
      return undefined;
    }

    return {
      name: user.name,
      email: user.email,
      contact: user.mobile,
    };
  }
}
