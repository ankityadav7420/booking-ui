import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { BackendBooking } from '../../../../core/models/booking.model';
import { BookingService } from '../../../../core/services/booking.service';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './checkout-page.component.html',
  styleUrl: './checkout-page.component.scss',
})
export class CheckoutPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly bookingService = inject(BookingService);

  protected readonly draft = this.bookingService.currentDraft;
  protected readonly paymentMethods = [
    { id: 'dummy', label: 'Dummy Razorpay', maskedValue: 'Backend simulated payment' },
    { id: 'upi', label: 'UPI', maskedValue: 'Demo only' },
    { id: 'card', label: 'Card', maskedValue: 'Demo only' },
  ];
  protected readonly selectedMethodId = signal(this.paymentMethods[0].id);
  protected readonly receipt = signal<BackendBooking | null>(this.bookingService.confirmedBooking());
  protected readonly error = signal('');
  protected readonly isPaying = signal(false);
  protected readonly holdExpiresAt = computed(() => {
    const expiresAt = this.draft()?.expiresAt;
    return expiresAt ? new Date(expiresAt) : null;
  });

  protected confirmPayment(): void {
    if (this.isPaying()) {
      return;
    }

    const draft = this.draft();

    if (!draft?.bookingId) {
      this.error.set('Seat hold is missing. Please select seats again.');
      return;
    }

    this.isPaying.set(true);
    this.bookingService
      .payBooking(draft.bookingId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => {
          this.error.set(error?.error?.message ?? 'Payment verification failed. Try holding the seats again.');
          this.isPaying.set(false);
          return of(null);
        }),
      )
      .subscribe((booking) => {
        if (booking) {
          this.receipt.set(booking);
        }
      });
  }
}
