import { Movie } from './movie.model';
import { ShowTime, Theatre } from './theatre.model';

export interface BookingDraft {
  movie: Movie;
  theatre: Theatre;
  showTime: ShowTime;
  seats: string[];
  bookingId?: string;
  amount?: number;
  convenienceFee?: number;
  totalAmount?: number;
  expiresAt?: string;
}

export interface BookingReceipt extends BookingDraft {
  id: string;
  paidAt: string;
  convenienceFee: number;
  total: number;
}

export interface BackendBooking {
  _id: string;
  bookingCode: string;
  movie: { _id: string; title: string; posterUrl?: string; language: string };
  theater: { _id: string; name: string; city: string; address?: string };
  show: { _id: string; startsAt: string; screenName: string };
  seats: string[];
  amount: number;
  convenienceFee: number;
  totalAmount: number;
  status: 'pending_payment' | 'confirmed' | 'cancelled' | 'failed';
}

export interface HoldSeatsResponse {
  booking: BackendBooking;
  expiresAt: string;
  message: string;
}

export interface PaymentCheckout {
  key: string;
  amount: number;
  currency: string;
  orderId: string;
  name: string;
  description: string;
}

export interface PaymentOrderResponse {
  payment: {
    _id: string;
    providerOrderId: string;
    amount: number;
  };
  checkout: PaymentCheckout;
}

export interface PaymentVerifyPayload {
  providerOrderId: string;
  providerPaymentId: string;
  providerSignature: string;
}
